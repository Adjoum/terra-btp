from fastapi import APIRouter, HTTPException
from fastapi.concurrency import run_in_threadpool

from app.config import settings
from app.schemas import ChatIn, ChatOut
from app.services import assistant

router = APIRouter(tags=["ia"])


@router.post("/ai/chat", response_model=ChatOut)
async def chat(payload: ChatIn):
    if not settings.groq_enabled:
        raise HTTPException(
            503,
            "Assistant indisponible : GROQ_API_KEY non configuré côté serveur.",
        )
    try:
        reply, used = await run_in_threadpool(
            assistant.chat,
            payload.message,
            payload.image,
            [m.model_dump() for m in payload.history],
        )
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(502, f"Erreur de l'assistant : {exc}") from exc
    return ChatOut(reply=reply, used_context=used)
