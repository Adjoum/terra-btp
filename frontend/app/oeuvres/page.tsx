import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, PlayCircle } from "lucide-react";

import { Footer } from "@/components/Footer";
import { MiniCarousel } from "@/components/MiniCarousel";
import { Navbar } from "@/components/Navbar";
import { Reveal } from "@/components/Reveal";
import { listVideos, listWorks } from "@/lib/client";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Réalisations — ${site.brand}`,
  description: "Galerie des chantiers et ouvrages livrés.",
};

export const dynamic = "force-dynamic";

export default async function OeuvresPage() {
  const [works, videos] = await Promise.all([listWorks(), listVideos()]);

  return (
    <main className="relative">
      <Navbar />

      {/* En-tête */}
      <section className="relative overflow-hidden pt-32 pb-12 md:pt-40">
        <div className="absolute inset-0 blueprint-bg opacity-25" />
        <div className="relative mx-auto max-w-7xl px-6">
          <p className="annotation mb-4">— Galerie</p>
          <h1 className="font-display text-4xl font-black uppercase leading-tight md:text-6xl">
            Nos <span className="gradient-text">réalisations</span>
          </h1>
          <p className="mt-4 max-w-xl text-bone/70">
            Chaque carte est un chantier livré. Survolez, laissez défiler,
            cliquez pour voir toutes les images en grand.
          </p>
        </div>
      </section>

      {/* Grille d'œuvres */}
      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-6">
          {works.length === 0 ? (
            <p className="py-16 text-center text-concrete">
              Les réalisations seront bientôt publiées.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((w, i) => (
                <Reveal key={w.id} delay={(i % 3) * 0.08}>
                  <Link
                    href={`/oeuvres/${w.id}`}
                    data-cursor="hover"
                    className="group block overflow-hidden rounded-2xl border border-concrete/12 bg-ink-800 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-glow/40 hover:shadow-[0_24px_60px_-28px_rgba(234,88,12,0.5)]"
                  >
                    <div className="relative">
                      <MiniCarousel
                        images={w.images}
                        alt={w.title}
                        autoPlay
                        controls={false}
                        className="aspect-[4/3]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                      <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/70 text-amber-soft opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                      {w.images.length > 1 && (
                        <span className="absolute left-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[10px] text-bone backdrop-blur">
                          {w.images.length} photos
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-amber-soft">
                        {w.category} · {w.year || "—"}
                      </span>
                      <h2 className="mt-1 font-display text-lg font-bold leading-snug text-bone">
                        {w.title}
                      </h2>
                      <p className="mt-1 font-mono text-xs text-concrete">
                        {w.location} {w.surface && `· ${w.surface}`}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section vidéos */}
      {videos.length > 0 && (
        <section className="border-t border-concrete/10 bg-ink-800 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <Reveal>
              <p className="annotation mb-4 flex items-center gap-2">
                <PlayCircle className="h-4 w-4" />— En vidéo
              </p>
              <h2 className="font-display text-3xl font-extrabold uppercase md:text-4xl">
                Les chantiers <span className="gradient-text">en mouvement</span>
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {videos.map((v, i) => (
                <Reveal key={v.id} delay={(i % 2) * 0.1}>
                  <article className="overflow-hidden rounded-2xl border border-concrete/12 bg-ink">
                    <video
                      src={v.url}
                      controls
                      preload="metadata"
                      playsInline
                      className="aspect-video w-full bg-ink-700"
                    />
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold text-bone">
                        {v.title}
                      </h3>
                      {v.description && (
                        <p className="mt-2 leading-relaxed text-bone/70">
                          {v.description}
                        </p>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
