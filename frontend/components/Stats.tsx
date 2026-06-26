"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

import { site } from "@/lib/site";

function Counter({ value, suffix }: { value: string; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);
  const target = parseInt(value, 10) || 0;

  useEffect(() => {
    if (!inView) return;
    let frame: number;
    const start = performance.now();
    const dur = 1400;
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * target));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <span ref={ref} className="font-display text-5xl font-black md:text-6xl">
      {n}
      <span className="gradient-text">{suffix}</span>
    </span>
  );
}

export function Stats() {
  return (
    <section className="border-y border-concrete/10 bg-ink-800">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-concrete/10 md:grid-cols-4">
        {site.stats.map((s) => (
          <div
            key={s.label}
            className="bg-ink-800 px-6 py-10 text-center md:py-14"
          >
            <Counter value={s.value} suffix={s.suffix} />
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.22em] text-concrete">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
