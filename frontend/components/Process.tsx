import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

export function Process() {
  return (
    <section
      id="process"
      className="relative overflow-hidden border-y border-concrete/10 bg-ink-800 py-24 md:py-32"
    >
      <div className="absolute inset-0 blueprint-bg opacity-40" />
      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal>
          <p className="annotation mb-4">— De la visite aux clés</p>
          <h2 className="max-w-2xl font-display text-4xl font-extrabold uppercase leading-tight md:text-5xl">
            Une méthode qui se lit <span className="gradient-text">comme un plan</span>
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-px bg-concrete/10 md:grid-cols-4">
          {site.process.map((step, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="group h-full bg-ink-800 p-8 transition-colors hover:bg-ink-700">
                <span className="font-mono text-sm text-blueprint">
                  ÉTAPE {String(i + 1).padStart(2, "0")}
                </span>
                <div className="my-5 h-px w-full bg-concrete/15">
                  <div className="h-px w-0 bg-terra-gradient transition-all duration-500 group-hover:w-full" />
                </div>
                <h3 className="font-display text-xl font-bold text-bone">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-bone/70">
                  {step.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
