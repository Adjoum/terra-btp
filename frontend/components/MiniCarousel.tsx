"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

export function MiniCarousel({
  images,
  alt,
  className = "",
  autoPlay = false,
  interval = 2600,
  controls = true,
}: {
  images: string[];
  alt: string;
  className?: string;
  autoPlay?: boolean;
  interval?: number;
  controls?: boolean;
}) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!autoPlay || !images || images.length < 2) return;
    const id = setInterval(
      () => setI((v) => (v + 1) % images.length),
      interval
    );
    return () => clearInterval(id);
  }, [autoPlay, images, interval]);

  if (!images || images.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-ink-700 text-concrete ${className}`}
      >
        <ImageOff className="h-8 w-8" />
      </div>
    );
  }

  const prev = () => setI((v) => (v - 1 + images.length) % images.length);
  const next = () => setI((v) => (v + 1) % images.length);

  return (
    <div className={`group relative overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[i]}
        alt={`${alt} ${i + 1}`}
        className="h-full w-full object-cover transition-transform duration-500"
      />

      {images.length > 1 && controls && (
        <>
          <button
            onClick={prev}
            aria-label="Image précédente"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-ink/70 p-1.5 text-bone opacity-0 backdrop-blur transition-opacity group-hover:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={next}
            aria-label="Image suivante"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-ink/70 p-1.5 text-bone opacity-0 backdrop-blur transition-opacity group-hover:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, k) => (
              <button
                key={k}
                onClick={() => setI(k)}
                aria-label={`Voir l'image ${k + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  k === i ? "w-5 bg-amber-glow" : "w-1.5 bg-bone/50"
                }`}
              />
            ))}
          </div>
          <span className="absolute right-2 top-2 rounded-full bg-ink/70 px-2 py-0.5 font-mono text-[10px] text-bone backdrop-blur">
            {i + 1}/{images.length}
          </span>
        </>
      )}
    </div>
  );
}
