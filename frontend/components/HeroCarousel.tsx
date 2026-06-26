"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

import { site } from "@/lib/site";

export function HeroCarousel() {
  const slides = site.carousel;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      5200
    );
    return () => clearInterval(id);
  }, [slides.length]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <AnimatePresence mode="sync">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={slides[index].url}
            alt={slides[index].caption}
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {/* Voiles pour la lisibilité + ambiance sombre */}
      <div className="absolute inset-0 bg-ink/72" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/70" />
      <div className="absolute inset-0 blueprint-bg opacity-60" />

      {/* Légende + pagination */}
      <div className="absolute bottom-6 left-6 z-10 flex items-center gap-4 md:bottom-10 md:left-10">
        <span className="annotation">
          {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </span>
        <span className="hidden h-px w-10 bg-blueprint/50 md:block" />
        <AnimatePresence mode="wait">
          <motion.span
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            className="font-mono text-xs text-bone/80"
          >
            {slides[index].caption}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="absolute bottom-6 right-6 z-10 flex gap-2 md:bottom-10 md:right-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Voir le chantier ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index ? "w-8 bg-amber-glow" : "w-3 bg-concrete/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
