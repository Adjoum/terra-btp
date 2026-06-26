"""Service RAG basé sur Pinecone avec embeddings intégrés.

Pinecone crée les embeddings côté serveur avec multilingual-e5-large.
"""

from __future__ import annotations

import uuid

from app.config import settings

_pc = None
_index = None


def _client():
    global _pc

    if _pc is None:
        from pinecone import Pinecone

        _pc = Pinecone(api_key=settings.PINECONE_API_KEY)

    return _pc


def _get_index():
    """Récupère ou crée l'index Pinecone avec embeddings intégrés."""
    global _index

    if _index is not None:
        return _index

    pc = _client()

    existing = {item["name"] for item in pc.list_indexes()}

    if settings.PINECONE_INDEX not in existing:
        pc.create_index_for_model(
            name=settings.PINECONE_INDEX,
            cloud=settings.PINECONE_CLOUD,
            region=settings.PINECONE_REGION,
            embed={
                "model": settings.PINECONE_EMBED_MODEL,
                "field_map": {
                    "text": "text",
                },
            },
        )

    _index = pc.Index(settings.PINECONE_INDEX)
    return _index


def chunk_text(text: str, size: int = 800, overlap: int = 120) -> list[str]:
    """Découpe le texte en segments avec chevauchement."""
    text = " ".join(text.split())

    if not text:
        return []

    if len(text) <= size:
        return [text]

    chunks: list[str] = []
    start = 0

    while start < len(text):
        end = start + size
        chunks.append(text[start:end])

        if end >= len(text):
            break

        start = end - overlap

    return chunks


def add_document(title: str, text: str) -> list[str]:
    """Découpe et indexe un document dans Pinecone."""
    index = _get_index()
    chunks = chunk_text(text)

    records: list[dict[str, str]] = []
    chunk_ids: list[str] = []

    for chunk in chunks:
        chunk_id = f"k_{uuid.uuid4().hex}"
        chunk_ids.append(chunk_id)

        records.append(
            {
                "_id": chunk_id,
                "text": chunk,
                "title": title,
            }
        )

    if records:
        index.upsert_records(
            namespace=settings.PINECONE_NAMESPACE,
            records=records,
        )

    return chunk_ids


def delete_chunks(chunk_ids: list[str]) -> None:
    """Supprime les segments Pinecone associés à une connaissance."""
    if not chunk_ids:
        return

    index = _get_index()

    index.delete(
        ids=chunk_ids,
        namespace=settings.PINECONE_NAMESPACE,
    )


def search(query: str, top_k: int = 4) -> list[str]:
    """Recherche les passages les plus pertinents dans Pinecone."""
    if not query.strip():
        return []

    index = _get_index()

    result = index.search(
        namespace=settings.PINECONE_NAMESPACE,
        top_k=top_k,
        inputs={"text": query},
        fields=["text", "title"],
    )

    hits: list[str] = []

    for hit in result.result.hits:
        text = (hit.fields or {}).get("text")

        if text:
            hits.append(text)

    return hits