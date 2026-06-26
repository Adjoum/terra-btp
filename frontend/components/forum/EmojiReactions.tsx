"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { SmilePlus } from "lucide-react";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });

/**
 * Réactions emoji génériques (publications ET commentaires).
 * - `initial`  : compteurs de départ { "👍": 3, ... }
 * - `onReact`  : callback déclenché à chaque réaction (appel API)
 * Le sélecteur est responsive : feuille basse plein écran sur mobile,
 * popover ancré sur desktop.
 */
export function EmojiReactions({
  initial,
  onReact,
}: {
  initial: Record<string, number>;
  onReact: (emoji: string) => void | Promise<void>;
}) {
  const [reactions, setReactions] = useState<Record<string, number>>(
    initial ?? {}
  );
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const add = async (emoji: string) => {
    setReactions((r) => ({ ...r, [emoji]: (r[emoji] ?? 0) + 1 }));
    setOpen(false);
    await onReact(emoji);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {Object.entries(reactions).map(([emoji, count]) => (
        <button
          key={emoji}
          onClick={() => add(emoji)}
          className="flex items-center gap-1 rounded-full border border-concrete/20 bg-ink-700 px-2 py-0.5 text-sm transition-colors hover:border-amber-glow"
        >
          <span>{emoji}</span>
          <span className="font-mono text-xs text-concrete">{count}</span>
        </button>
      ))}

      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Ajouter une réaction"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-concrete/20 text-concrete transition-colors hover:border-amber-glow hover:text-amber-soft"
        >
          <SmilePlus className="h-4 w-4" />
        </button>

        {open && (
          <>
            {/* Voile mobile pour fermer en tapant à côté */}
            <div
              className="fixed inset-0 z-[65] bg-ink/50 sm:hidden"
              onClick={() => setOpen(false)}
            />
            {/* Mobile : feuille basse pleine largeur · Desktop : popover ancré */}
            <div className="fixed inset-x-2 bottom-2 z-[70] sm:absolute sm:inset-auto sm:bottom-10 sm:left-0 sm:w-[300px]">
              <EmojiPicker
                theme={"dark" as never}
                onEmojiClick={(d: { emoji: string }) => add(d.emoji)}
                lazyLoadEmojis
                width="100%"
                height={360}
                previewConfig={{ showPreview: false }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}