"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, Plus, X } from "lucide-react";

import { uploadImages } from "@/lib/client";
import { CameraCapture } from "./CameraCapture";

export function ImageUploader({
  value,
  onChange,
  max = 5,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [camera, setCamera] = useState(false);
  const [error, setError] = useState("");

  const remaining = max - value.length;

  const pushFiles = async (files: File[]) => {
    if (files.length === 0) return;
    const slice = files.slice(0, remaining);
    setBusy(true);
    setError("");
    const res = await uploadImages(slice);
    setBusy(false);
    if (res.ok && res.urls) onChange([...value, ...res.urls]);
    else setError(res.error ?? "Upload impossible.");
  };

  const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    await pushFiles(files);
    e.target.value = "";
  };

  const removeAt = (i: number) => onChange(value.filter((_, k) => k !== i));

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((url, i) => (
          <div
            key={url}
            className="relative h-24 w-24 overflow-hidden rounded-xl border border-concrete/20"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`image ${i + 1}`} className="h-full w-full object-cover" />
            <button
              onClick={() => removeAt(i)}
              aria-label="Retirer"
              className="absolute right-1 top-1 rounded-full bg-ink/80 p-1 text-bone hover:text-terra-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1.5 font-mono text-[10px] text-bone">
              {i + 1}
            </span>
          </div>
        ))}

        {remaining > 0 && (
          <>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-concrete/30 text-concrete transition-colors hover:border-amber-glow hover:text-amber-soft"
            >
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Plus className="h-5 w-5" />
                  <span className="font-mono text-[10px]">Importer</span>
                </>
              )}
            </button>
            <button
              onClick={() => setCamera(true)}
              disabled={busy}
              className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-concrete/30 text-concrete transition-colors hover:border-amber-glow hover:text-amber-soft"
            >
              <Camera className="h-5 w-5" />
              <span className="font-mono text-[10px]">Photo</span>
            </button>
          </>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        onChange={onFiles}
        className="hidden"
      />

      <p className="mt-2 font-mono text-xs text-concrete">
        {value.length}/{max} images · JPEG, PNG, WebP
      </p>
      {error && <p className="mt-1 font-mono text-xs text-terra-300">{error}</p>}

      {camera && (
        <CameraCapture
          onCapture={(file) => pushFiles([file])}
          onClose={() => setCamera(false)}
        />
      )}
    </div>
  );
}
