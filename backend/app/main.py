import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine
from app.routers import ai, auth, contact, content, forum, knowledge, videos, works


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


app = FastAPI(title=settings.PROJECT_NAME, version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Fichiers statiques (images uploadees)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs("static/videos", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# Routeurs
app.include_router(content.router, prefix="/api")
app.include_router(contact.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(works.router, prefix="/api")
app.include_router(forum.router, prefix="/api")
app.include_router(knowledge.router, prefix="/api")
app.include_router(ai.router, prefix="/api")
app.include_router(videos.router, prefix="/api")


@app.get("/health", tags=["sante"])
async def health():
    return {
        "status": "ok",
        "service": settings.PROJECT_NAME,
        "groq": settings.groq_enabled,
        "pinecone": settings.pinecone_enabled,
    }
