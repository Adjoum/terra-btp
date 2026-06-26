from fastapi import APIRouter, HTTPException, status

from app.config import settings
from app.schemas import LoginIn, TokenOut

router = APIRouter(tags=["auth"])


@router.post("/auth/login", response_model=TokenOut)
async def login(payload: LoginIn):
    if payload.password != settings.ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Mot de passe incorrect.",
        )
    return TokenOut(token=settings.ADMIN_TOKEN)
