import { Quote, Star } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import type { Testimonial } from "@/lib/types";

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <p className="annotation mb-4">— Ce qu'ils en disent</p>
          <h2 className="font-display text-4xl font-extrabold uppercase leading-tight md:text-5xl">
            La réputation se <span className="gradient-text">construit aussi</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {items.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.1}>
              <figure className="glass hover-lift h-full rounded-2xl p-8">
                <Quote className="h-8 w-8 text-terra-400" />
                <blockquote className="mt-5 text-lg leading-relaxed text-bone/90">
                  {t.quote}
                </blockquote>
                <div className="mt-6 flex gap-1">
                  {Array.from({ length: t.rating }).map((_, s) => (
                    <Star
                      key={s}
                      className="h-4 w-4 fill-amber-glow text-amber-glow"
                    />
                  ))}
                </div>
                <figcaption className="mt-5 border-t border-concrete/15 pt-5">
                  <p className="font-display font-bold text-bone">{t.author}</p>
                  <p className="font-mono text-xs text-concrete">{t.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
