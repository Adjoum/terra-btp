import io

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_admin
from app.config import settings
from app.database import get_db
from app.models import Knowledge
from app.schemas import KnowledgeOut, KnowledgeTextIn
from app.services import rag

router = APIRouter(
    tags=["knowledge"], dependencies=[Depends(require_admin)]
)


def _require_pinecone():
    if not settings.pinecone_enabled:
        raise HTTPException(
            503, "Pinecone non configuré (PINECONE_API_KEY manquant)."
        )


@router.get("/admin/knowledge", response_model=list[KnowledgeOut])
async def list_knowledge(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Knowledge).order_by(Knowledge.created_at.desc()))
    return res.scalars().all()


@router.post(
    "/admin/knowledge/text",
    response_model=KnowledgeOut,
    status_code=status.HTTP_201_CREATED,
)
async def add_text(payload: KnowledgeTextIn, db: AsyncSession = Depends(get_db)):
    _require_pinecone()
    chunk_ids = await run_in_threadpool(
        rag.add_document, payload.title, payload.text
    )
    item = Knowledge(
        title=payload.title,
        source_type="text",
        char_count=len(payload.text),
        chunk_ids=chunk_ids,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


@router.post(
    "/admin/knowledge/file",
    response_model=KnowledgeOut,
    status_code=status.HTTP_201_CREATED,
)
async def add_file(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    _require_pinecone()
    raw = await file.read()
    name = (file.filename or "").lower()

    if name.endswith(".pdf"):
        text = await run_in_threadpool(_extract_pdf, raw)
        source = "pdf"
    elif name.endswith(".txt"):
        text = raw.decode("utf-8", errors="ignore")
        source = "txt"
    else:
        raise HTTPException(400, "Formats acceptés : .txt ou .pdf")

    if not text.strip():
        raise HTTPException(400, "Aucun texte extrait du fichier.")

    chunk_ids = await run_in_threadpool(rag.add_document, title, text)
    item = Knowledge(
        title=title,
        source_type=source,
        char_count=len(text),
        chunk_ids=chunk_ids,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


@router.delete(
    "/admin/knowledge/{kid}", status_code=status.HTTP_204_NO_CONTENT
)
async def delete_knowledge(kid: int, db: AsyncSession = Depends(get_db)):
    item = await db.get(Knowledge, kid)
    if not item:
        raise HTTPException(404, "Connaissance introuvable.")
    if settings.pinecone_enabled and item.chunk_ids:
        try:
            await run_in_threadpool(rag.delete_chunks, item.chunk_ids)
        except Exception:
            pass
    await db.delete(item)
    await db.commit()


def _extract_pdf(raw: bytes) -> str:
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(raw))
    return "\n".join((page.extract_text() or "") for page in reader.pages)
