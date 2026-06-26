import os
import uuid

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_admin
from app.database import get_db
from app.models import Video
from app.schemas import VideoOut, VideoUploadOut
from app.services import video as vsvc

router = APIRouter(tags=["videos"])

ALLOWED = {
    "video/mp4",
    "video/quicktime",
    "video/x-matroska",
    "video/webm",
    "video/x-msvideo",
    "video/avi",
    "application/octet-stream",
}


def _to_out(v: Video) -> VideoOut:
    return VideoOut(
        id=v.id,
        title=v.title,
        description=v.description,
        status=v.status,
        url=vsvc.public_url(v.filename),
        duration=v.duration,
        original_size=v.original_size,
        compressed_size=v.compressed_size,
        created_at=v.created_at,
    )


# ----------------------- Public -----------------------
@router.get("/videos", response_model=list[VideoOut])
async def list_videos(db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Video).where(Video.status == "ready").order_by(Video.id.desc())
    )
    return [_to_out(v) for v in res.scalars().all()]


# ----------------------- Admin ------------------------
@router.get(
    "/admin/videos",
    response_model=list[VideoOut],
    dependencies=[Depends(require_admin)],
)
async def admin_list_videos(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Video).order_by(Video.id.desc()))
    return [_to_out(v) for v in res.scalars().all()]


@router.post(
    "/admin/videos",
    response_model=VideoUploadOut,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(require_admin)],
)
async def upload_video(
    background: BackgroundTasks,
    title: str = Form(...),
    description: str = Form(""),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    if file.content_type not in ALLOWED:
        raise HTTPException(400, f"Format vidéo non supporté : {file.content_type}")

    raw = await file.read()
    tmp_path, duration, size = vsvc.save_upload(raw, file.filename or "video.mp4")
    estimated = vsvc.estimate_seconds(duration, size)

    # Enregistrement en statut "processing"
    video = Video(
        title=title,
        description=description,
        status="processing",
        duration=duration,
        original_size=size,
    )
    db.add(video)
    await db.commit()
    await db.refresh(video)

    # Nom de fichier de sortie (.mp4 compressé)
    out_name = f"{uuid.uuid4().hex}.mp4"

    # Compression en tâche de fond (ffmpeg dans un thread)
    background.add_task(vsvc.process_video, video.id, tmp_path, out_name)

    return VideoUploadOut(
        id=video.id, status="processing", estimated_seconds=estimated
    )


@router.delete(
    "/admin/videos/{video_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
async def delete_video(video_id: int, db: AsyncSession = Depends(get_db)):
    video = await db.get(Video, video_id)
    if not video:
        raise HTTPException(404, "Vidéo introuvable.")
    if video.filename:
        path = os.path.join(vsvc.VIDEO_DIR, video.filename)
        if os.path.exists(path):
            try:
                os.remove(path)
            except OSError:
                pass
    await db.delete(video)
    await db.commit()
