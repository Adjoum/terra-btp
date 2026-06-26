"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

import { HeroCarousel } from "@/components/HeroCarousel";
import { MagneticButton } from "@/components/MagneticButton";
import { site } from "@/lib/site";

// Three.js uniquement côté client (pas de SSR pour WebGL)
const ThreeScene = dynamic(() => import("@/components/ThreeScene"), {
  ssr: false,
});

export function Hero() {
  const [motionOk, setMotionOk] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMotionOk(!mq.matches);
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden"
    >
      {/* Couche 1 : photos de chantier */}
      <HeroCarousel />

      {/* Couche 2 : scène Three.js réactive au curseur */}
      {motionOk && (
        <div className="absolute inset-0 z-[1] opacity-90">
          <ThreeScene />
        </div>
      )}

      {/* Couche 3 : contenu */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-28">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="annotation mb-6 flex items-center gap-3"
        >
          <span className="h-px w-8 bg-blueprint/60" />
          {site.hero.kicker}
        </motion.p>

        <h1 className="font-display text-5xl font-black uppercase leading-[0.92] tracking-tight sm:text-7xl lg:text-8xl">
          {site.hero.title.map((line, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.15 + i * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`block ${i === 1 ? "gradient-text" : "text-bone"}`}
            >
              {line}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="mt-8 max-w-xl text-lg leading-relaxed text-bone/80"
        >
          {site.hero.lead}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <MagneticButton href="#contact">Demander un devis</MagneticButton>
          <a href="#realisations" className="btn-ghost" data-cursor="hover">
            Voir les chantiers
          </a>
        </motion.div>
      </div>

      {/* Indice de défilement */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 md:block"
      >
        <div className="flex h-12 w-7 items-start justify-center rounded-full border border-concrete/40 p-2">
          <motion.span
            animate={{ y: [0, 14, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="h-2 w-1 rounded-full bg-amber-glow"
          />
        </div>
      </motion.div>
    </section>
  );
}
