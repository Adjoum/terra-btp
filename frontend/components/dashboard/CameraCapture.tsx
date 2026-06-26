"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, X } from "lucide-react";

export function CameraCapture({
  onCapture,
  onClose,
}: {
  onCapture: (file: File) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        setError("Caméra inaccessible. Vérifiez les autorisations du navigateur.");
      }
    }
    start();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [facing]);

  const shoot = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `photo-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        onCapture(file);
        onClose();
      },
      "image/jpeg",
      0.9
    );
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/90 p-4 backdrop-blur">
      <div className="glass w-full max-w-lg overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-concrete/15 px-4 py-3">
          <p className="font-display font-bold">Prendre une photo</p>
          <button onClick={onClose} aria-label="Fermer" className="text-concrete hover:text-bone">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-video bg-ink-700">
          {error ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-terra-300">
              {error}
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="flex items-center justify-center gap-4 p-4">
          <button
            onClick={() => setFacing((f) => (f === "environment" ? "user" : "environment"))}
            className="btn-ghost !px-4 !py-2.5"
            aria-label="Changer de caméra"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
          <button onClick={shoot} disabled={!!error} className="btn-terra disabled:opacity-40">
            <Camera className="h-5 w-5" />
            Capturer
          </button>
        </div>
      </div>
    </div>
  );
}
