"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useDragControls,
} from "framer-motion";
import {
  ImagePlus,
  Image as ImageIcon,
  Send,
  Sparkles,
  X,
  Loader2,
  Bot,
} from "lucide-react";

import { chatWithAssistant, fileToDataUrl } from "@/lib/client";
import type { ChatMessage } from "@/lib/types";

// Image de fond par défaut (placée dans frontend/public/images/)
const DEFAULT_BG = "images/im_background_AI.jpeg";    //"/images/chat-bg.svg";

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Bonjour 👋 Je suis l'assistant de TERRA BTP. Une question sur un chantier, un devis, un délai ? Vous pouvez aussi joindre une photo.",
    },
  ]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [bg, setBg] = useState<string>(DEFAULT_BG);

  const controls = useDragControls();
  const fileRef = useRef<HTMLInputElement>(null);
  const bgRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persistance du fond choisi par le visiteur
  useEffect(() => {
    const saved = localStorage.getItem("terra_chat_bg");
    if (saved) setBg(saved);
  }, []);

  const onPickBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      const url = await fileToDataUrl(f);
      setBg(url);
      try {
        localStorage.setItem("terra_chat_bg", url);
      } catch {
        /* image trop lourde pour le localStorage : on garde juste en session */
      }
    }
    e.target.value = "";
  };

  const clearBg = () => {
    setBg(DEFAULT_BG);
    localStorage.removeItem("terra_chat_bg");
  };

  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setImage(await fileToDataUrl(f));
    e.target.value = "";
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: text,
      image: image ?? undefined,
    };
    const history = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((m) => [...m, userMsg]);
    setInput("");
    const sentImage = image;
    setImage(null);
    setLoading(true);

    setTimeout(
      () => scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight),
      50
    );

    const res = await chatWithAssistant({
      message: text,
      image: sentImage,
      history,
    });

    setMessages((m) => [
      ...m,
      {
        role: "assistant",
        content: res.ok
          ? res.reply ?? ""
          : `⚠️ ${res.error ?? "Une erreur est survenue."}`,
      },
    ]);
    setLoading(false);
    setTimeout(
      () => scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight),
      50
    );
  };

  return (
    <>
      {/* Bouton flottant scintillant */}
      <motion.button
        onClick={() => setOpen((o) => !o)}
        data-cursor="hover"
        aria-label="Assistant IA"
        className="fixed bottom-6 right-6 z-[80] flex h-16 w-16 items-center justify-center rounded-full bg-terra-gradient text-ink shadow-[0_0_40px_-6px_rgba(245,158,11,0.7)]"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        animate={{
          boxShadow: [
            "0 0 30px -8px rgba(245,158,11,0.6)",
            "0 0 48px -4px rgba(234,88,12,0.85)",
            "0 0 30px -8px rgba(245,158,11,0.6)",
          ],
        }}
        transition={{ duration: 2.4, repeat: Infinity }}
      >
        <motion.span
          animate={{ rotate: [0, 12, -8, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Sparkles className="h-7 w-7" />
        </motion.span>
        {/* étincelles */}
        <motion.span
          className="absolute -right-1 -top-1 text-amber-soft"
          animate={{ opacity: [0, 1, 0], scale: [0.6, 1, 0.6] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: 0.4 }}
        >
          <Sparkles className="h-3 w-3" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            drag
            dragListener={false}
            dragControls={controls}
            dragMomentum={false}
            dragElastic={0.06}
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="glass fixed bottom-28 right-6 z-[81] flex h-[32rem] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-2xl shadow-2xl"
            style={{ backdropFilter: "blur(18px)" }}
          >
            {/* En-tête = poignée de déplacement */}
            <div
              onPointerDown={(e) => controls.start(e)}
              className="flex cursor-grab items-center justify-between border-b border-concrete/15 bg-ink-700/60 px-4 py-3 active:cursor-grabbing"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-terra-gradient text-ink">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold leading-none">
                    Assistant TERRA
                  </p>
                  <p className="font-mono text-[10px] text-concrete">
                    glissez pour déplacer
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <input
                  ref={bgRef}
                  type="file"
                  accept="image/*"
                  onChange={onPickBg}
                  className="hidden"
                />
                <button
                  onClick={() => bgRef.current?.click()}
                  aria-label="Changer le fond"
                  title="Changer le fond"
                  className="rounded-lg p-1.5 text-concrete transition-colors hover:text-amber-soft"
                >
                  <ImageIcon className="h-4 w-4" />
                </button>
                {bg !== DEFAULT_BG && (
                  <button
                    onClick={clearBg}
                    aria-label="Revenir au fond par défaut"
                    title="Fond par défaut"
                    className="rounded-lg px-1.5 py-1 font-mono text-[10px] text-concrete transition-colors hover:text-terra-300"
                  >
                    reset
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Fermer"
                  className="text-concrete transition-colors hover:text-bone"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Conversation (le contenu glisse sur le fond, voilé pour rester lisible) */}
            <div className="relative flex-1 overflow-hidden">
              {bg && (
                <>
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${bg})` }}
                  />
                  <div className="absolute inset-0 bg-ink/80" />
                  <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/40 to-ink/80" />
                </>
              )}
              <div
                ref={scrollRef}
                className="relative h-full space-y-3 overflow-y-auto p-4"
              >
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                        m.role === "user"
                          ? "rounded-br-sm bg-terra-gradient text-ink"
                          : bg
                            ? "rounded-bl-sm bg-ink-700/90 text-bone backdrop-blur-sm"
                            : "rounded-bl-sm bg-ink-700 text-bone/90"
                      }`}
                    >
                      {m.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={m.image}
                          alt="pièce jointe"
                          className="mb-2 max-h-32 rounded-lg object-cover"
                        />
                      )}
                      <span className="whitespace-pre-wrap">{m.content}</span>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-ink-700 px-3.5 py-2.5 text-sm text-concrete">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      réflexion…
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Aperçu image jointe */}
            {image && (
              <div className="flex items-center gap-2 border-t border-concrete/15 px-4 py-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt="à envoyer"
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <span className="font-mono text-xs text-concrete">
                  image jointe
                </span>
                <button
                  onClick={() => setImage(null)}
                  className="ml-auto text-concrete hover:text-terra-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Saisie */}
            <div className="flex items-end gap-2 border-t border-concrete/15 p-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onPickImage}
                className="hidden"
              />
              <button
                onClick={() => fileRef.current?.click()}
                aria-label="Joindre une image"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-concrete/25 text-concrete transition-colors hover:border-amber-glow hover:text-amber-soft"
              >
                <ImagePlus className="h-5 w-5" />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                placeholder="Votre message…"
                className="max-h-24 flex-1 resize-none rounded-xl border border-concrete/20 bg-ink-700 px-3 py-2.5 text-sm text-bone outline-none placeholder:text-concrete/60 focus:border-amber-glow"
              />
              <button
                onClick={send}
                disabled={loading || !input.trim()}
                aria-label="Envoyer"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terra-gradient text-ink transition-opacity disabled:opacity-40"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}