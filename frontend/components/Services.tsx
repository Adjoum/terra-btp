import { Brush, Hammer, Map, Wrench } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import type { Service } from "@/lib/types";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  brick: Hammer,
  map: Map,
  trowel: Brush,
  wrench: Wrench,
};

export function Services({ services }: { services: Service[] }) {
  return (
    <section id="services" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <p className="annotation mb-4">— Ce qu'on sait faire</p>
          <h2 className="max-w-2xl font-display text-4xl font-extrabold uppercase leading-tight md:text-5xl">
            Quatre métiers, <span className="gradient-text">un seul niveau</span> d'exigence
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {services.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Hammer;
            return (
              <Reveal key={s.id} delay={i * 0.08}>
                <article
                  data-cursor="hover"
                  className="glass hover-lift group relative h-full rounded-2xl p-8"
                >
                  <span className="absolute right-6 top-6 font-mono text-xs text-concrete/50">
                    {String(s.order).padStart(2, "0")}
                  </span>
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-terra-gradient text-ink">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-bone">
                    {s.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-bone/70">
                    {s.summary}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
