import type { Metadata } from "next";

import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `À propos — ${site.brand}`,
  description: site.about.intro,
};

export default function AboutPage() {
  const a = site.about;
  return (
    <main className="relative">
      <Navbar />

      <section className="relative overflow-hidden pt-32 pb-20 md:pt-40">
        <div className="absolute inset-0 blueprint-bg opacity-30" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          {/* Photo */}
          <Reveal>
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-concrete/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.photo}
                  alt={site.founder}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5">
                  <p className="font-display text-2xl font-bold text-bone">
                    {site.founder}
                  </p>
                  <p className="font-mono text-xs text-amber-soft">
                    {site.founderRole}
                  </p>
                </div>
              </div>
              <span className="annotation absolute -right-3 top-6 hidden rotate-90 lg:block">
                {site.region}
              </span>
            </div>
          </Reveal>

          {/* Texte */}
          <Reveal delay={0.1}>
            <p className="annotation mb-4">— Portrait</p>
            <h1 className="font-display text-4xl font-black uppercase leading-tight md:text-5xl">
              {a.title}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-bone/85">
              {a.intro}
            </p>
            {a.paragraphs.map((p, i) => (
              <p key={i} className="mt-4 leading-relaxed text-bone/70">
                {p}
              </p>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Valeurs */}
      <section className="border-y border-concrete/10 bg-ink-800 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <p className="annotation mb-4">— Ce qui ne se négocie pas</p>
            <h2 className="font-display text-3xl font-extrabold uppercase md:text-4xl">
              Quatre valeurs de <span className="gradient-text">chantier</span>
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-px bg-concrete/10 sm:grid-cols-2 lg:grid-cols-4">
            {a.values.map((v, i) => (
              <Reveal key={v.label} delay={i * 0.08}>
                <div className="h-full bg-ink-800 p-8">
                  <span className="font-mono text-sm text-blueprint">
                    0{i + 1}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-bone">
                    {v.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-bone/70">
                    {v.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
