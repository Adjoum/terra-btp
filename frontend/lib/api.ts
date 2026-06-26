import type { ContactPayload, Project, Service, Testimonial } from "./types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * Petit wrapper fetch. Si le backend n'est pas joignable (dev sans API lancée),
 * on retombe sur des données de secours pour que la page reste présentable.
 */
async function safeGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export function getServices() {
  return safeGet<Service[]>("/api/services", FALLBACK_SERVICES);
}

export function getProjects() {
  return safeGet<Project[]>("/api/projects", FALLBACK_PROJECTS);
}

export function getTestimonials() {
  return safeGet<Testimonial[]>("/api/testimonials", FALLBACK_TESTIMONIALS);
}

export async function postContact(
  payload: ContactPayload
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { ok: false, error: data?.detail?.[0]?.msg ?? "Envoi impossible." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Serveur injoignable. Réessaie plus tard." };
  }
}

// --- Données de secours (miroir du seed backend) -------------------------
const FALLBACK_SERVICES: Service[] = [
  {
    id: 1,
    slug: "gros-oeuvre",
    title: "Gros œuvre & maçonnerie",
    summary:
      "Fondations, dalles, élévation de murs, chaînages. La structure qui tient debout sous tout le reste, coulée aux normes.",
    icon: "brick",
    order: 1,
  },
  {
    id: 2,
    slug: "lotissement",
    title: "Lotissement & viabilisation",
    summary:
      "Bornage, terrassement, voirie et réseaux divers. On prépare le terrain pour qu'il soit prêt à bâtir et à habiter.",
    icon: "map",
    order: 2,
  },
  {
    id: 3,
    slug: "finitions",
    title: "Finitions & second œuvre",
    summary:
      "Enduits, carrelage, peinture, plomberie, électricité. Le travail soigné qui transforme une coque en maison livrée.",
    icon: "trowel",
    order: 3,
  },
  {
    id: 4,
    slug: "renovation",
    title: "Rénovation & divers",
    summary:
      "Réhabilitation, extensions, clôtures, petits ouvrages. On reprend l'existant et on règle ce que les autres laissent en plan.",
    icon: "wrench",
    order: 4,
  },
];

const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    title: "Villa duplex R+1 — Quartier Balmer",
    category: "Bâtiment",
    location: "San-Pédro",
    year: 2024,
    surface: "320 m²",
    image_url:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&q=80",
    description:
      "Construction clé en main d'une villa duplex, du décapage à la remise des clés en 9 mois.",
    order: 1,
  },
  {
    id: 2,
    title: "Lotissement résidentiel — 18 parcelles",
    category: "Lotissement",
    location: "Grand-Béréby",
    year: 2023,
    surface: "2,4 ha",
    image_url:
      "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&q=80",
    description:
      "Terrassement, voirie et bornage de 18 parcelles viabilisées, prêtes à construire.",
    order: 2,
  },
  {
    id: 3,
    title: "Immeuble commercial R+2",
    category: "Bâtiment",
    location: "San-Pédro",
    year: 2023,
    surface: "540 m²",
    image_url:
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200&q=80",
    description:
      "Gros œuvre et façade d'un immeuble mixte commerces + bureaux en centre-ville.",
    order: 3,
  },
  {
    id: 4,
    title: "Mur de clôture & portail",
    category: "Divers",
    location: "Sassandra",
    year: 2024,
    surface: "180 ml",
    image_url:
      "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1200&q=80",
    description:
      "Clôture maçonnée de 180 mètres linéaires avec portail métallique sur mesure.",
    order: 4,
  },
  {
    id: 5,
    title: "Réhabilitation d'une école primaire",
    category: "Rénovation",
    location: "Tabou",
    year: 2022,
    surface: "6 classes",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80",
    description:
      "Reprise de toiture, enduits et sols de six salles de classe pendant les vacances.",
    order: 5,
  },
  {
    id: 6,
    title: "Dalle & soubassement — Villa basse",
    category: "Bâtiment",
    location: "San-Pédro",
    year: 2024,
    surface: "210 m²",
    image_url:
      "https://images.unsplash.com/photo-1590725140246-20acdee442be?w=1200&q=80",
    description:
      "Fondations semi-profondes et dalle portée pour une villa de plain-pied sur terrain en pente.",
    order: 6,
  },
];

const FALLBACK_TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    author: "Aïcha K.",
    role: "Propriétaire, San-Pédro",
    quote:
      "Le chantier a été livré dans les délais et le devis a été tenu au franc près. C'est rare, je le dis.",
    rating: 5,
  },
  {
    id: 2,
    author: "M. Traoré",
    role: "Promoteur immobilier",
    quote:
      "Sérieux sur la qualité du béton et la sécurité du chantier. On travaille ensemble depuis trois programmes.",
    rating: 5,
  },
  {
    id: 3,
    author: "Fatou D.",
    role: "Cliente particulière",
    quote:
      "Ils ont repris une construction abandonnée que personne ne voulait toucher. Aujourd'hui j'y habite.",
    rating: 5,
  },
];
