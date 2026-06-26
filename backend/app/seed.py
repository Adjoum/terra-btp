"""Insère des données de démonstration. Idempotent : ne réinsère pas si déjà rempli.

Usage :  python -m app.seed
"""

import asyncio
import sys

from sqlalchemy import select

from app.database import AsyncSessionLocal, Base, engine
from app.models import Project, Service, Testimonial

SERVICES = [
    dict(
        slug="gros-oeuvre",
        title="Gros œuvre & maçonnerie",
        summary="Fondations, dalles, élévation de murs, chaînages. La structure "
        "qui tient debout sous tout le reste, coulée aux normes.",
        icon="brick",
        order=1,
    ),
    dict(
        slug="lotissement",
        title="Lotissement & viabilisation",
        summary="Bornage, terrassement, voirie et réseaux divers. On prépare le "
        "terrain pour qu'il soit prêt à bâtir et à habiter.",
        icon="map",
        order=2,
    ),
    dict(
        slug="finitions",
        title="Finitions & second œuvre",
        summary="Enduits, carrelage, peinture, plomberie, électricité. Le travail "
        "soigné qui transforme une coque en maison livrée.",
        icon="trowel",
        order=3,
    ),
    dict(
        slug="renovation",
        title="Rénovation & divers",
        summary="Réhabilitation, extensions, clôtures, petits ouvrages. On reprend "
        "l'existant et on règle ce que les autres laissent en plan.",
        icon="wrench",
        order=4,
    ),
]

PROJECTS = [
    dict(
        title="Villa duplex R+1 — Quartier Balmer",
        category="Bâtiment",
        location="San-Pédro",
        year=2024,
        surface="320 m²",
        image_url="https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&q=80",
        description="Construction clé en main d'une villa duplex, du décapage à la "
        "remise des clés en 9 mois.",
        order=1,
    ),
    dict(
        title="Lotissement résidentiel — 18 parcelles",
        category="Lotissement",
        location="Grand-Béréby",
        year=2023,
        surface="2,4 ha",
        image_url="https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&q=80",
        description="Terrassement, voirie et bornage de 18 parcelles viabilisées, "
        "prêtes à construire.",
        order=2,
    ),
    dict(
        title="Immeuble commercial R+2",
        category="Bâtiment",
        location="San-Pédro",
        year=2023,
        surface="540 m²",
        image_url="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200&q=80",
        description="Gros œuvre et façade d'un immeuble mixte commerces + bureaux "
        "en centre-ville.",
        order=3,
    ),
    dict(
        title="Mur de clôture & portail — Résidence privée",
        category="Divers",
        location="Sassandra",
        year=2024,
        surface="180 ml",
        image_url="https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1200&q=80",
        description="Clôture maçonnée de 180 mètres linéaires avec portail métallique "
        "sur mesure.",
        order=4,
    ),
    dict(
        title="Réhabilitation d'une école primaire",
        category="Rénovation",
        location="Tabou",
        year=2022,
        surface="6 classes",
        image_url="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80",
        description="Reprise de toiture, enduits et sols de six salles de classe "
        "pendant les vacances scolaires.",
        order=5,
    ),
    dict(
        title="Dalle & soubassement — Villa basse",
        category="Bâtiment",
        location="San-Pédro",
        year=2024,
        surface="210 m²",
        image_url="https://images.unsplash.com/photo-1590725140246-20acdee442be?w=1200&q=80",
        description="Fondations semi-profondes et dalle portée pour une villa de "
        "plain-pied sur terrain en pente.",
        order=6,
    ),
]

TESTIMONIALS = [
    dict(
        author="Aïcha K.",
        role="Propriétaire, San-Pédro",
        quote="Le chantier a été livré dans les délais et le devis a été tenu au "
        "franc près. C'est rare, je le dis.",
        rating=5,
    ),
    dict(
        author="M. Traoré",
        role="Promoteur immobilier",
        quote="Sérieux sur la qualité du béton et la sécurité du chantier. On "
        "travaille ensemble depuis trois programmes.",
        rating=5,
    ),
    dict(
        author="Fatou D.",
        role="Cliente particulière",
        quote="Ils ont repris une construction abandonnée que personne ne voulait "
        "toucher. Aujourd'hui j'y habite.",
        rating=5,
    ),
]


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        existing = await db.execute(select(Service).limit(1))
        if existing.scalars().first():
            print("Données déjà présentes — seed ignoré.")
            return

        db.add_all([Service(**s) for s in SERVICES])
        db.add_all([Project(**p) for p in PROJECTS])
        db.add_all([Testimonial(**t) for t in TESTIMONIALS])
        await db.commit()
        print(
            f"Seed terminé : {len(SERVICES)} services, "
            f"{len(PROJECTS)} projets, {len(TESTIMONIALS)} témoignages."
        )


if __name__ == "__main__":
    # Windows : psycopg async refuse le ProactorEventLoop par défaut.
    if sys.platform == "win32":
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(seed())
