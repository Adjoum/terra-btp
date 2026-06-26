# TERRA BTP — Site vitrine BTP

Site moderne pour un artisan du bâtiment (maçonnerie, lotissement, finitions, rénovation).
Concept visuel **« Blueprint × Latérite »** : un univers sombre type plan d'architecte
sur lequel se détache une scène Three.js de blocs de béton réactifs au curseur.

```
projet/
├── backend/     FastAPI + PostgreSQL (Neon)
└── frontend/    Next.js 14 + Three.js + Framer Motion
```

## Stack

| Côté | Techno |
|------|--------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, React Three Fiber / drei |
| Backend | FastAPI, SQLAlchemy 2 (async), psycopg v3, Pydantic v2 |
| Base de données | PostgreSQL — **Neon** (gratuit, hors Supabase) |

## Démarrage rapide

1. **Base de données** : crée un projet gratuit sur [neon.tech](https://neon.tech),
   récupère la chaîne de connexion.
2. **Backend** : voir `backend/README.md`.
3. **Frontend** : voir `frontend/README.md`.

Le frontend possède un **fallback de données** : si l'API n'est pas lancée,
la page reste entièrement présentable avec des données de démonstration.

## Les effets « signature »

- Scène **Three.js** en fond du héro (blocs de béton + structure filaire) qui
  s'incline vers le curseur. Désactivée automatiquement si l'utilisateur a activé
  « réduire les animations ».
- **Curseur personnalisé** (point + anneau à ressort) et **boutons magnétiques**.
- **Carrousel** plein écran (fondu + zoom), **compteurs animés**, **révélations au scroll**,
  **filtres** de réalisations animés.

## Personnalisation

Tout le contenu éditable est centralisé dans `frontend/lib/site.ts`
(nom, baseline, téléphone, photos du carrousel, statistiques, étapes).
Les services / projets / témoignages affichés viennent de la base (modifiable via le seed
ou directement en base).

> Les photos sont des placeholders Unsplash : remplace les URLs dans `lib/site.ts`,
> le seed backend et ajoute ton domaine d'images dans `frontend/next.config.mjs`.

## Déploiement

- **Frontend** → Vercel (variable `NEXT_PUBLIC_API_URL` = URL publique de l'API).
- **Backend** → Render / Railway / Fly.io (variables `DATABASE_URL` et `CORS_ORIGINS`).
- **DB** → Neon (déjà en ligne).
