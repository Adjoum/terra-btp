from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration chargee depuis les variables d'environnement / .env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    PROJECT_NAME: str = "TERRA BTP API"
    ENVIRONMENT: str = "development"

    # --- Base de donnees -------------------------------------------------
    DATABASE_URL: str = (
        "postgresql+psycopg://postgres:postgres@localhost:5432/terrabtp"
    )

    # --- CORS ------------------------------------------------------------
    CORS_ORIGINS: str = "http://localhost:3000"

    # --- Admin (dashboard) ----------------------------------------------
    # Mot de passe de connexion au dashboard + jeton renvoye apres login.
    ADMIN_PASSWORD: str = "change-moi"
    ADMIN_TOKEN: str = "terra-admin-token-change-moi"

    # --- Assistant IA (Groq) --------------------------------------------
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "meta-llama/llama-4-scout-17b-16e-instruct"

    # --- RAG (Pinecone, embeddings integres) ----------------------------
    PINECONE_API_KEY: str = ""
    PINECONE_INDEX: str = "terrabtp-knowledge"
    PINECONE_NAMESPACE: str = "default"
    PINECONE_EMBED_MODEL: str = "multilingual-e5-large"
    PINECONE_CLOUD: str = "aws"
    PINECONE_REGION: str = "us-east-1"

    # --- Fichiers --------------------------------------------------------
    UPLOAD_DIR: str = "static/uploads"
    PUBLIC_BASE_URL: str = "http://localhost:8000"

    @field_validator("DATABASE_URL")
    @classmethod
    def force_psycopg_driver(cls, v: str) -> str:
        if v.startswith("postgresql+"):
            return v
        if v.startswith("postgresql://"):
            return v.replace("postgresql://", "postgresql+psycopg://", 1)
        if v.startswith("postgres://"):
            return v.replace("postgres://", "postgresql+psycopg://", 1)
        return v

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def groq_enabled(self) -> bool:
        return bool(self.GROQ_API_KEY)

    @property
    def pinecone_enabled(self) -> bool:
        return bool(self.PINECONE_API_KEY)


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
