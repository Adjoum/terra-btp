"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

import { Reveal } from "@/components/Reveal";
import type { Project } from "@/lib/types";

export function Projects({ projects }: { projects: Project[] }) {
  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return ["Tous", ...Array.from(set)];
  }, [projects]);

  const [filter, setFilter] = useState("Tous");
  const shown =
    filter === "Tous"
      ? projects
      : projects.filter((p) => p.category === filter);

  return (
    <section id="realisations" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="annotation mb-4">— Sur le terrain</p>
              <h2 className="font-display text-4xl font-extrabold uppercase leading-tight md:text-5xl">
                Des chantiers, <span className="gradient-text">pas des promesses</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setFilter(c)}
                  data-cursor="hover"
                  className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                    filter === c
                      ? "bg-terra-gradient text-ink"
                      : "border border-concrete/25 text-concrete hover:text-amber-soft"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <motion.div layout className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((p) => (
              <motion.article
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
                data-cursor="hover"
                className="group relative overflow-hidden rounded-2xl border border-concrete/12"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={p.image_url}
                    alt={p.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-amber-soft backdrop-blur">
                    {p.category}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6">
                  <div className="annotation mb-2 flex items-center gap-2 text-blueprint/90">
                    <span>{p.location}</span>
                    <span className="h-px w-4 bg-blueprint/40" />
                    <span>{p.year}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold leading-snug text-bone">
                    {p.title}
                  </h3>
                  <p className="mt-2 max-h-0 overflow-hidden text-sm text-bone/70 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100">
                    {p.description}
                  </p>
                  {p.surface && (
                    <span className="mt-3 inline-block font-mono text-xs text-concrete">
                      ▸ {p.surface}
                    </span>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
