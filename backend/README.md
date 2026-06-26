# TERRA BTP — Backend (FastAPI)

API REST pour les services, réalisations, témoignages et messages de contact.

## Prérequis

- Python 3.11+
- Une base PostgreSQL. **Neon** est recommandé (gratuit, hors Supabase) : https://neon.tech

## Pourquoi Neon ?

Offre gratuite généreuse, PostgreSQL standard, mise en veille automatique.
Alternatives gratuites équivalentes : **Aiven**, **Railway**, **Render PostgreSQL**, **CockroachDB Serverless**.

Récupère la chaîne fournie par Neon et adapte-la au driver `psycopg` :

```
postgresql+psycopg://<user>:<password>@<host>/<db>?sslmode=require
```

## Installation

```bash
cd backend
python -m venv .venv
source .venv/bin/activate         # Windows : .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env              # puis colle ton DATABASE_URL Neon
```

## Seed (données de démonstration)

```bash
python -m app.seed
```

Crée les tables et insère 4 services, 6 projets, 3 témoignages (idempotent).

## Lancer l'API

```bash
uvicorn app.main:app --reload
```

> **Windows** : si tu vois une erreur `ProactorEventLoop` au lancement,
> utilise plutôt le lanceur fourni (il force le bon event loop) :
> ```bash
> python run.py
> ```

- API : http://localhost:8000
- Documentation interactive : http://localhost:8000/docs
- Santé : http://localhost:8000/health

## Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| GET  | `/api/services` | Liste des métiers |
| GET  | `/api/projects?category=` | Réalisations (filtre optionnel) |
| GET  | `/api/testimonials` | Témoignages clients |
| POST | `/api/contact` | Enregistre une demande de devis |
| GET  | `/health` | État du service |

## Structure

```
backend/
├── app/
│   ├── main.py          # app FastAPI, CORS, routeurs, création des tables
│   ├── config.py        # variables d'environnement (pydantic-settings)
│   ├── database.py      # moteur async + session
│   ├── models.py        # tables ORM
│   ├── schemas.py       # schémas Pydantic (validation)
│   ├── seed.py          # données de démonstration
│   └── routers/
│       ├── content.py   # services / projets / témoignages
│       └── contact.py   # formulaire de contact
├── requirements.txt
└── .env.example
```

## Déploiement (Render, exemple)

- Build : `pip install -r requirements.txt`
- Start : `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Variables : `DATABASE_URL`, `CORS_ORIGINS` (inclure l'URL Vercel du frontend).

## v2 — Admin, Assistant IA & Forum

### Variables supplémentaires (`.env`)

| Variable | Rôle |
|----------|------|
| `ADMIN_PASSWORD` | Mot de passe de connexion au dashboard |
| `ADMIN_TOKEN` | Jeton renvoyé après login (mets une longue chaîne aléatoire) |
| `GROQ_API_KEY` | Clé Groq pour l'assistant ([console.groq.com/keys](https://console.groq.com/keys)) |
| `GROQ_MODEL` | Modèle multimodal (défaut : llama-4-scout) |
| `PINECONE_API_KEY` | Clé Pinecone pour le RAG ([app.pinecone.io](https://app.pinecone.io)) |
| `PINECONE_INDEX` / `PINECONE_NAMESPACE` | Index et namespace de la base de connaissances |
| `PUBLIC_BASE_URL` | URL publique du backend (sert les images uploadées) |

> L'assistant et le RAG sont **optionnels** : sans clé Groq/Pinecone, l'API
> répond `503` proprement sur `/api/ai/chat` et `/api/admin/knowledge/*`,
> le reste du site fonctionne.

### Pinecone — embeddings intégrés

On utilise l'inférence **intégrée** de Pinecone (`create_index_for_model` +
`upsert_records` + `search`) avec le modèle `multilingual-e5-large` : aucun
fournisseur d'embeddings séparé n'est requis. L'index est créé automatiquement
au premier ajout de connaissance.

### Nouvelles routes

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/auth/login` | – | Connexion admin → jeton |
| GET | `/api/works` | – | Œuvres réalisées (public) |
| POST/PUT/DELETE | `/api/admin/works[/{id}]` | admin | CRUD œuvres |
| POST | `/api/admin/uploads` | admin | Upload d'images (max 5) |
| GET/POST | `/api/forum/posts` | – | Publications |
| GET/POST | `/api/forum/posts/{id}/comments` | – | Commentaires récursifs |
| POST | `/api/forum/posts/{id}/reactions` | – | Réactions emoji |
| GET/POST/DELETE | `/api/admin/knowledge[...]` | admin | RAG : texte, txt, pdf |
| POST | `/api/ai/chat` | – | Assistant Groq multimodal + RAG |

Les images uploadées sont servies sous `/static/uploads/...`.
