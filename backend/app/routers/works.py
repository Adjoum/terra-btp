import os
import uuid

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_admin
from app.config import settings
from app.database import get_db
from app.models import Work
from app.schemas import UploadOut, WorkCreate, WorkOut

router = APIRouter(tags=["works"])

ALLOWED = {"image/jpeg", "image/png", "image/webp", "image/gif"}
EXT = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif"}


# ----------------------- Public -----------------------
@router.get("/works", response_model=list[WorkOut])
async def list_works(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Work).order_by(Work.order, Work.id.desc()))
    return res.scalars().all()


@router.get("/works/{work_id}", response_model=WorkOut)
async def get_work(work_id: int, db: AsyncSession = Depends(get_db)):
    work = await db.get(Work, work_id)
    if not work:
        raise HTTPException(404, "Œuvre introuvable.")
    return work


# ----------------------- Admin ------------------------
@router.post(
    "/admin/uploads",
    response_model=UploadOut,
    dependencies=[Depends(require_admin)],
)
async def upload_images(files: list[UploadFile] = File(...)):
    """Reçoit des images (depuis le disque ou la caméra) et renvoie leurs URLs."""
    if len(files) > 5:
        raise HTTPException(400, "5 images maximum par œuvre.")
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    urls: list[str] = []
    for f in files:
        if f.content_type not in ALLOWED:
            raise HTTPException(400, f"Format non supporté : {f.content_type}")
        name = f"{uuid.uuid4().hex}{EXT[f.content_type]}"
        path = os.path.join(settings.UPLOAD_DIR, name)
        with open(path, "wb") as out:
            out.write(await f.read())
        urls.append(f"{settings.PUBLIC_BASE_URL}/static/uploads/{name}")
    return UploadOut(urls=urls)


@router.post(
    "/admin/works",
    response_model=WorkOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
async def create_work(payload: WorkCreate, db: AsyncSession = Depends(get_db)):
    work = Work(**payload.model_dump())
    db.add(work)
    await db.commit()
    await db.refresh(work)
    return work


@router.put(
    "/admin/works/{work_id}",
    response_model=WorkOut,
    dependencies=[Depends(require_admin)],
)
async def update_work(
    work_id: int, payload: WorkCreate, db: AsyncSession = Depends(get_db)
):
    work = await db.get(Work, work_id)
    if not work:
        raise HTTPException(404, "Œuvre introuvable.")
    for k, v in payload.model_dump().items():
        setattr(work, k, v)
    await db.commit()
    await db.refresh(work)
    return work


@router.delete(
    "/admin/works/{work_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
async def delete_work(work_id: int, db: AsyncSession = Depends(get_db)):
    work = await db.get(Work, work_id)
    if not work:
        raise HTTPException(404, "Œuvre introuvable.")
    await db.delete(work)
    await db.commit()
