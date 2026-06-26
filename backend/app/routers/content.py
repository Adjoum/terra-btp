from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Project, Service, Testimonial
from app.schemas import ProjectOut, ServiceOut, TestimonialOut

router = APIRouter(tags=["contenu"])


@router.get("/services", response_model=list[ServiceOut])
async def list_services(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Service).order_by(Service.order))
    return result.scalars().all()


@router.get("/projects", response_model=list[ProjectOut])
async def list_projects(
    category: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Project).order_by(Project.order, Project.year.desc())
    if category and category.lower() != "tous":
        stmt = stmt.where(Project.category == category)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/testimonials", response_model=list[TestimonialOut])
async def list_testimonials(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Testimonial).order_by(Testimonial.id))
    return result.scalars().all()
