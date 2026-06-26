"""Service Assistant IA : Groq multimodal + contexte RAG."""

from __future__ import annotations

from app.config import settings
from app.services import rag

SYSTEM_PROMPT = (
    "Tu es l'assistant de TERRA BTP, une entreprise ivoirienne de bâtiment, "
    "maçonnerie et lotissement. Tu réponds en français, de façon claire, "
    "concrète et chaleureuse. Tu aides les visiteurs sur les services, les "
    "réalisations, les devis et les questions techniques de construction. "
    "Si un contexte documentaire est fourni, appuie-toi dessus en priorité. "
    "Si tu ne sais pas, propose de contacter l'entreprise."
)

_client = None


def _groq():
    global _client
    if _client is None:
        from groq import Groq

        _client = Groq(api_key=settings.GROQ_API_KEY)
    return _client


def build_context(question: str) -> str:
    if not settings.pinecone_enabled:
        return ""
    try:
        passages = rag.search(question, top_k=4)
    except Exception:
        return ""
    if not passages:
        return ""
    joined = "\n---\n".join(passages)
    return f"\n\nContexte documentaire (base de connaissances) :\n{joined}"


def chat(question: str, image: str | None, history: list[dict]) -> tuple[str, bool]:
    """Renvoie (réponse, contexte_utilisé)."""
    context = build_context(question)
    system = SYSTEM_PROMPT + context

    messages: list[dict] = [{"role": "system", "content": system}]

    # Historique (texte uniquement)
    for h in history[-8:]:
        role = "assistant" if h.get("role") == "assistant" else "user"
        messages.append({"role": role, "content": h.get("content", "")})

    # Dernier message utilisateur (multimodal si image)
    if image:
        messages.append(
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": question},
                    {"type": "image_url", "image_url": {"url": image}},
                ],
            }
        )
    else:
        messages.append({"role": "user", "content": question})

    completion = _groq().chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=messages,
        temperature=0.6,
        max_tokens=1024,
    )
    reply = completion.choices[0].message.content or ""
    return reply, bool(context)
