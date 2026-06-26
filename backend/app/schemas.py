from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---------- Service / Project / Testimonial (existant) ----------
class ServiceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    slug: str
    title: str
    summary: str
    icon: str
    order: int


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    category: str
    location: str
    year: int
    surface: str
    image_url: str
    description: str
    order: int


class TestimonialOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    author: str
    role: str
    quote: str
    rating: int


# ---------- Contact ----------
class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    project_type: str = Field(default="", max_length=80)
    message: str = Field(min_length=5, max_length=4000)


class ContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    created_at: datetime


# ---------- Auth ----------
class LoginIn(BaseModel):
    password: str


class TokenOut(BaseModel):
    token: str


# ---------- Works ----------
class WorkBase(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    category: str = Field(default="Bâtiment", max_length=80)
    location: str = Field(default="", max_length=120)
    year: int = Field(default=0, ge=0, le=2100)
    surface: str = Field(default="", max_length=60)
    description: str = Field(default="", max_length=4000)
    images: list[str] = Field(default_factory=list, max_length=5)
    order: int = 0


class WorkCreate(WorkBase):
    pass


class WorkOut(WorkBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


class UploadOut(BaseModel):
    urls: list[str]


# ---------- Forum ----------
class PostCreate(BaseModel):
    author_name: str = Field(default="Anonyme", max_length=120)
    content: str = Field(min_length=1, max_length=4000)


class CommentCreate(BaseModel):
    author_name: str = Field(default="Anonyme", max_length=120)
    content: str = Field(min_length=1, max_length=4000)
    parent_id: int | None = None


class ReactionCreate(BaseModel):
    emoji: str = Field(min_length=1, max_length=16)


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    post_id: int
    parent_id: int | None
    author_name: str
    content: str
    created_at: datetime
    reactions: dict[str, int] = Field(default_factory=dict)


class PostOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    author_name: str
    content: str
    created_at: datetime
    comment_count: int = 0
    reactions: dict[str, int] = Field(default_factory=dict)


# ---------- Knowledge (RAG) ----------
class KnowledgeTextIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    text: str = Field(min_length=5)


class KnowledgeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    source_type: str
    char_count: int
    created_at: datetime


# ---------- IA ----------
class ChatMessage(BaseModel):
    role: str
    content: str


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    image: str | None = None  # data URL base64 optionnelle
    history: list[ChatMessage] = Field(default_factory=list)


class ChatOut(BaseModel):
    reply: str
    used_context: bool = False


# ---------- Vidéos ----------
class VideoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    status: str
    url: str = ""
    duration: float = 0.0
    original_size: int = 0
    compressed_size: int = 0
    created_at: datetime


class VideoUploadOut(BaseModel):
    id: int
    status: str
    estimated_seconds: int
