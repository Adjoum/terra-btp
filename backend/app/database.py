from collections.abc import AsyncGenerator

from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings

# psycopg v3 gère le driver async ET sync avec la même URL "postgresql+psycopg".
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    pool_pre_ping=True,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

# Moteur SYNCHRONE : utilisé par le worker de compression vidéo (tâche de fond
# exécutée dans un thread). Évite tout conflit d'event loop, surtout sous Windows
# où l'asyncio-subprocess n'est pas supporté par le SelectorEventLoop.
sync_engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SyncSessionLocal = sessionmaker(bind=sync_engine, expire_on_commit=False)


class Base(DeclarativeBase):
    """Base déclarative pour tous les modèles ORM."""


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dépendance FastAPI : fournit une session par requête."""
    async with AsyncSessionLocal() as session:
        yield session
