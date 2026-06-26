"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  X,
} from "lucide-react";

import { Navbar } from "@/components/Navbar";
import { getWork } from "@/lib/client";
import type { Work } from "@/lib/types";

export default function WorkDetailPage() {
  const params = useParams();
  const id = Number(params?.id);

  const [work, setWork] = useState<Work | null>(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (!id) return;
    getWork(id).then((w) => {
      setWork(w);
      setLoading(false);
    });
  }, [id]);

  const images = work?.images ?? [];

  const prev = useCallback(
    () => setActive((v) => (v - 1 + images.length) % images.length),
    [images.length]
  );
  const next = useCallback(
    () => setActive((v) => (v + 1) % images.length),
    [images.length]
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, prev, next]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-glow" />
      </div>
    );
  }

  if (!work) {
    return (
      <main className="relative">
        <Navbar />
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <h1 className="font-display text-3xl font-bold">Œuvre introuvable</h1>
          <Link href="/oeuvres" className="btn-terra mt-6">
            Retour aux réalisations
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative">
      <Navbar />

      <section className="pt-28 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          <Link
            href="/oeuvres"
            className="mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-concrete transition-colors hover:text-amber-soft"
          >
            <ArrowLeft className="h-4 w-4" />
            Réalisations
          </Link>

          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            {/* Galerie */}
            <div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-concrete/12 bg-ink-800">
                {images.length > 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={images[active]}
                    alt={`${work.title} ${active + 1}`}
                    className="h-full w-full cursor-zoom-in object-cover"
                    onClick={() => setLightbox(true)}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-concrete">
                    Aucune image
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      onClick={prev}
                      aria-label="Précédente"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-ink/70 p-2 text-bone backdrop-blur hover:text-amber-soft"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={next}
                      aria-label="Suivante"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-ink/70 p-2 text-bone backdrop-blur hover:text-amber-soft"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {images.length > 0 && (
                  <button
                    onClick={() => setLightbox(true)}
                    aria-label="Plein écran"
                    className="absolute right-3 top-3 rounded-full bg-ink/70 p-2 text-bone backdrop-blur hover:text-amber-soft"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Miniatures */}
              {images.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <button
                      key={img}
                      onClick={() => setActive(i)}
                      className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                        i === active ? "border-amber-glow" : "border-transparent"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`miniature ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Infos */}
            <div>
              <span className="annotation">
                {work.category} · {work.year || "—"}
              </span>
              <h1 className="mt-3 font-display text-3xl font-black uppercase leading-tight md:text-4xl">
                {work.title}
              </h1>

              <dl className="mt-8 space-y-4 border-t border-concrete/15 pt-6 font-mono text-sm">
                {work.location && (
                  <div className="flex justify-between">
                    <dt className="text-concrete">Lieu</dt>
                    <dd className="text-bone">{work.location}</dd>
                  </div>
                )}
                {work.surface && (
                  <div className="flex justify-between">
                    <dt className="text-concrete">Surface / quantité</dt>
                    <dd className="text-bone">{work.surface}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-concrete">Catégorie</dt>
                  <dd className="text-bone">{work.category}</dd>
                </div>
              </dl>

              {work.description && (
                <p className="mt-6 leading-relaxed text-bone/80">
                  {work.description}
                </p>
              )}

              <Link href="/#contact" className="btn-terra mt-8 inline-flex">
                Un projet similaire ? Devis gratuit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox plein écran */}
      {lightbox && images.length > 0 && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/95 p-4 backdrop-blur"
          onClick={() => setLightbox(false)}
        >
          <button
            onClick={() => setLightbox(false)}
            aria-label="Fermer"
            className="absolute right-5 top-5 text-concrete hover:text-bone"
          >
            <X className="h-7 w-7" />
          </button>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[active]}
            alt={`${work.title} plein écran`}
            className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="Précédente"
                className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full bg-ink/70 p-3 text-bone hover:text-amber-soft"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="Suivante"
                className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-ink/70 p-3 text-bone hover:text-amber-soft"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
              <span className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-ink/70 px-3 py-1 font-mono text-xs text-bone">
                {active + 1} / {images.length}
              </span>
            </>
          )}
        </div>
      )}
    </main>
  );
}
