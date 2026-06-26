"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Film,
  Loader2,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";

import {
  adminListVideos,
  deleteVideo,
  uploadVideo,
} from "@/lib/client";
import type { VideoItem } from "@/lib/types";

function mb(bytes: number) {
  return (bytes / (1024 * 1024)).toFixed(1) + " Mo";
}

export function VideosManager() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = async () => {
    setVideos(await adminListVideos());
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  // Polling tant qu'au moins une vidéo est en traitement
  useEffect(() => {
    const anyProcessing = videos.some((v) => v.status === "processing");
    if (!anyProcessing) return;
    const id = setInterval(refresh, 4000);
    return () => clearInterval(id);
  }, [videos]);

  const submit = async () => {
    if (!title.trim() || !file) return;
    setBusy(true);
    setNotice(null);
    const res = await uploadVideo(title, desc, file);
    setBusy(false);
    if (res.ok) {
      const est = res.estimated ?? 0;
      const mins = Math.floor(est / 60);
      const secs = est % 60;
      const human = mins > 0 ? `~${mins} min ${secs}s` : `~${secs}s`;
      setNotice({
        ok: true,
        text: `Vidéo reçue. Compression en cours — publication estimée dans ${human}.`,
      });
      setTitle("");
      setDesc("");
      setFile(null);
      refresh();
    } else {
      setNotice({ ok: false, text: res.error ?? "Échec." });
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Supprimer cette vidéo ?")) return;
    if (await deleteVideo(id)) refresh();
  };

  const field =
    "w-full rounded-xl border border-concrete/20 bg-ink-700 px-4 py-3 text-bone placeholder:text-concrete/60 outline-none focus:border-amber-glow";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      {/* Ajout */}
      <div>
        <h2 className="font-display text-2xl font-bold">Vidéos</h2>
        <p className="mb-5 font-mono text-xs text-concrete">
          Compressées automatiquement (H.264 · 720p) avant publication
        </p>

        <div className="glass rounded-2xl p-6">
          <input
            className={field}
            placeholder="Titre de la vidéo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className={`${field} mt-3 min-h-24 resize-none`}
            placeholder="Description (chantier, lieu, contexte…)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="mt-3 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-concrete/30 py-8 text-concrete hover:border-amber-glow hover:text-amber-soft"
          >
            <Upload className="h-6 w-6" />
            <span className="font-mono text-xs">
              {file ? file.name : "Choisir une vidéo (mp4, mov, mkv, webm…)"}
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />

          <button
            onClick={submit}
            disabled={busy || !file || !title.trim()}
            className="btn-terra mt-4 w-full disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Film className="h-5 w-5" />}
            Envoyer & compresser
          </button>

          {notice && (
            <p
              className={`mt-3 text-center font-mono text-xs ${
                notice.ok ? "text-blueprint" : "text-terra-300"
              }`}
            >
              {notice.text}
            </p>
          )}

          <p className="mt-4 font-mono text-[11px] leading-relaxed text-concrete">
            La compression tourne sur le serveur (ffmpeg). Le temps dépend de la
            durée de la vidéo et de la machine. La vidéo apparaît sur la page
            Œuvres une fois prête. L'original n'est pas conservé.
          </p>
        </div>
      </div>

      {/* Liste */}
      <div>
        <h3 className="mb-4 font-display text-lg font-bold">Bibliothèque</h3>
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-amber-glow" />
          </div>
        ) : videos.length === 0 ? (
          <p className="py-12 text-center text-concrete">Aucune vidéo.</p>
        ) : (
          <div className="space-y-3">
            {videos.map((v) => (
              <div key={v.id} className="glass overflow-hidden rounded-xl">
                {v.status === "ready" && v.url && (
                  <video
                    src={v.url}
                    controls
                    preload="metadata"
                    className="aspect-video w-full bg-ink-700"
                  />
                )}
                <div className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-bone">{v.title}</p>
                    {v.description && (
                      <p className="mt-0.5 line-clamp-2 text-sm text-bone/60">
                        {v.description}
                      </p>
                    )}
                    <div className="mt-2">
                      {v.status === "processing" && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-amber-soft">
                          <Clock className="h-3.5 w-3.5 animate-pulse" />
                          En compression…
                        </span>
                      )}
                      {v.status === "ready" && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-blueprint">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Publiée · {mb(v.original_size)} → {mb(v.compressed_size)}
                        </span>
                      )}
                      {v.status === "failed" && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-terra-300">
                          <XCircle className="h-3.5 w-3.5" />
                          Échec de compression (ffmpeg installé ?)
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => remove(v.id)}
                    aria-label="Supprimer"
                    className="text-concrete hover:text-terra-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
