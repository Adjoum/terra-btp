# TERRA BTP — Frontend (Next.js 14)

Landing page immersive : carrousel d'en-tête, scène Three.js réactive au curseur,
curseur personnalisé, animations Framer Motion.

## Installation

```bash
cd frontend
npm install
cp .env.local.example .env.local   # ajuste NEXT_PUBLIC_API_URL si besoin
npm run dev
```

Ouvre http://localhost:3000

> Sans backend lancé, la page reste fonctionnelle grâce au **fallback de données**
> intégré dans `lib/api.ts`.

## Scripts

| Commande | Effet |
|----------|-------|
| `npm run dev` | Développement (hot reload) |
| `npm run build` | Build de production |
| `npm run start` | Sert le build |

## Personnalisation

- **Contenu éditorial** : `lib/site.ts` (marque, baseline, téléphone/WhatsApp,
  photos du carrousel, statistiques, étapes de la méthode).
- **Couleurs & typo** : `tailwind.config.ts` (thème « Blueprint × Latérite »).
- **Polices** : `lib/fonts.ts` (Archivo / Manrope / Space Mono via `next/font`).
- **Photos distantes** : ajoute ton domaine dans `next.config.mjs` → `images.remotePatterns`.

## Structure

```
frontend/
├── app/
│   ├── layout.tsx        # polices, métadonnées, curseur global
│   ├── page.tsx          # assemblage + fetch des données
│   └── globals.css       # thème, grille blueprint, utilitaires
├── components/
│   ├── Hero.tsx          # héro (carrousel + Three.js + titre)
│   ├── ThreeScene.tsx    # scène 3D réactive au curseur (signature)
│   ├── HeroCarousel.tsx  # carrousel d'images
│   ├── CustomCursor.tsx  # curseur personnalisé
│   ├── MagneticButton.tsx
│   ├── Navbar.tsx · Stats.tsx · Services.tsx · Projects.tsx
│   ├── Process.tsx · Testimonials.tsx · Contact.tsx · Footer.tsx
│   └── Reveal.tsx        # révélation au scroll
└── lib/
    ├── site.ts · fonts.ts · types.ts
    └── api.ts            # client API + fallback
```

## Accessibilité / performance

- `prefers-reduced-motion` respecté (la scène 3D et les transitions se désactivent).
- Curseur natif conservé sur écrans tactiles.
- Images optimisées via `next/image`.

## Déploiement (Vercel)

1. Importe le dossier `frontend/`.
2. Variable d'environnement : `NEXT_PUBLIC_API_URL` = URL publique de l'API FastAPI.
3. Deploy.

## v2 — Dashboard, Assistant IA & Forum

### Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page (carrousel, Three.js, réalisations…) |
| `/a-propos` | Portrait de l'ouvrier |
| `/forum` | Forum social (commentaires récursifs, réactions emoji) |
| `/dashboard` | Administration (protégée par mot de passe) |
| 404 | Page non trouvée sur-thème |

### Dashboard (`/dashboard`)

- **Connexion** : mot de passe = `ADMIN_PASSWORD` du backend. Le jeton est
  stocké dans le `localStorage` du navigateur.
- **Onglet Œuvres** : ajout/édition/suppression. Chaque œuvre a un carrousel
  d'en-tête de 1 à 5 images, **importées depuis le disque ou prises à la caméra**
  (getUserMedia). Les images sont envoyées au backend et servies via `/static`.
- **Onglet Connaissances IA** : gestion CRUD du RAG — ajout par **texte direct**,
  **fichier .txt** ou **.pdf**, liste et suppression.

### Assistant IA

Bouton scintillant en bas à droite (toutes les pages). Popup **déplaçable à la
souris** (poignée = en-tête), conversation **multimodale** (joindre une image ou
prendre une photo). Réponses via Groq + contexte RAG Pinecone.

### Forum

Publications, **commentaires récursifs imbriqués à l'infini** (réponses aux
réponses), et **réactions emoji** via `emoji-picker-react` (catalogue complet) super!.
