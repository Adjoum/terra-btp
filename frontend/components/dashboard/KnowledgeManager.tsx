"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";

import {
  addKnowledgeFile,
  addKnowledgeText,
  deleteKnowledge,
  listKnowledge,
} from "@/lib/client";
import type { Knowledge } from "@/lib/types";

export function KnowledgeManager() {
  const [items, setItems] = useState<Knowledge[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"text" | "file">("text");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = async () => {
    setLoading(true);
    setItems(await listKnowledge());
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const submit = async () => {
    if (!title.trim()) return;
    setBusy(true);
    setMsg(null);
    let res;
    if (mode === "text") {
      if (text.trim().length < 5) {
        setBusy(false);
        return;
      }
      res = await addKnowledgeText(title, text);
    } else {
      if (!file) {
        setBusy(false);
        return;
      }
      res = await addKnowledgeFile(title, file);
    }
    setBusy(false);
    if (res.ok) {
      setMsg({ ok: true, text: "Connaissance indexée ✓" });
      setTitle("");
      setText("");
      setFile(null);
      refresh();
    } else {
      setMsg({ ok: false, text: res.error ?? "Échec." });
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Supprimer cette connaissance ?")) return;
    if (await deleteKnowledge(id)) refresh();
  };

  const field =
    "w-full rounded-xl border border-concrete/20 bg-ink-700 px-4 py-3 text-bone placeholder:text-concrete/60 outline-none focus:border-amber-glow";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      {/* Ajout */}
      <div>
        <h2 className="font-display text-2xl font-bold">Base de connaissances</h2>
        <p className="mb-5 font-mono text-xs text-concrete">
          Alimente l'assistant IA (RAG Pinecone)
        </p>

        <div className="glass rounded-2xl p-6">
          <div className="mb-4 flex gap-2">
            {(["text", "file"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-lg py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                  mode === m
                    ? "bg-terra-gradient text-ink"
                    : "border border-concrete/25 text-concrete"
                }`}
              >
                {m === "text" ? "Texte direct" : "Fichier txt/pdf"}
              </button>
            ))}
          </div>

          <input
            className={field}
            placeholder="Titre de la connaissance"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {mode === "text" ? (
            <textarea
              className={`${field} mt-3 min-h-40 resize-none`}
              placeholder="Collez ici le texte à apprendre (services, tarifs, FAQ…)"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="mt-3 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-concrete/30 py-10 text-concrete hover:border-amber-glow hover:text-amber-soft"
            >
              <Upload className="h-6 w-6" />
              <span className="font-mono text-xs">
                {file ? file.name : "Choisir un fichier .txt ou .pdf"}
              </span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />

          <button
            onClick={submit}
            disabled={busy}
            className="btn-terra mt-4 w-full disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            Indexer
          </button>

          {msg && (
            <p
              className={`mt-3 text-center font-mono text-xs ${
                msg.ok ? "text-blueprint" : "text-terra-300"
              }`}
            >
              {msg.text}
            </p>
          )}
        </div>
      </div>

      {/* Liste */}
      <div>
        <h3 className="mb-4 font-display text-lg font-bold">
          Connaissances indexées
        </h3>
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-amber-glow" />
          </div>
        ) : items.length === 0 ? (
          <p className="py-12 text-center text-concrete">
            Aucune connaissance. L'assistant répondra sans contexte documentaire.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((k) => (
              <div
                key={k.id}
                className="glass flex items-center gap-4 rounded-xl p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink-700 text-amber-soft">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-bone">{k.title}</p>
                  <p className="font-mono text-[11px] text-concrete">
                    {k.source_type.toUpperCase()} · {k.char_count} caractères
                  </p>
                </div>
                <button
                  onClick={() => remove(k.id)}
                  aria-label="Supprimer"
                  className="text-concrete hover:text-terra-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
