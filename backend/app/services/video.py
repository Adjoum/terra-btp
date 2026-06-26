"""Compression vidéo via ffmpeg.

Toute vidéo est transcodée en H.264 720p (qualité préservée, poids réduit) AVANT
conservation. L'original est supprimé : on ne garde que la version compressée.

Le worker s'exécute en tâche de fond (thread) et met à jour la base via une
session SYNCHRONE — évite tout problème d'event loop, y compris sous Windows.
"""

from __future__ import annotations

import os
import shutil
import subprocess

from app.config import settings
from app.database import SyncSessionLocal
from app.models import Video

VIDEO_DIR = "static/videos"
TMP_DIR = "static/videos/_tmp"


def ffprobe_duration(path: str) -> float:
    """Durée de la vidéo en secondes (0 si indéterminée)."""
    try:
        out = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                path,
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )
        return float(out.stdout.strip())
    except Exception:
        return 0.0


def estimate_seconds(duration: float, size_bytes: int) -> int:
    """Estimation grossière du temps de compression (preset medium, 720p)."""
    base = 6
    if duration and duration > 0:
        return int(base + duration * 1.3)
    return int(base + size_bytes / (2 * 1024 * 1024))  # ~1 s / 2 Mo


def compress(input_path: str, output_path: str) -> bool:
    """Lance ffmpeg avec les paramètres demandés. True si succès."""
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        input_path,
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-b:v",
        "550k",
        "-maxrate",
        "650k",
        "-bufsize",
        "1200k",
        "-pix_fmt",
        "yuv420p",
        "-vf",
        "scale=-2:720",
        "-r",
        "30",
        "-c:a",
        "aac",
        "-b:a",
        "96k",
        "-movflags",
        "+faststart",
        output_path,
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=3600)
        return res.returncode == 0 and os.path.exists(output_path)
    except Exception:
        return False


def process_video(video_id: int, input_path: str, filename: str) -> None:
    """Tâche de fond : compresse, ne garde que la version légère, met à jour la DB."""
    os.makedirs(VIDEO_DIR, exist_ok=True)
    output_path = os.path.join(VIDEO_DIR, filename)

    ok = compress(input_path, output_path)

    # On ne conserve jamais l'original
    if os.path.exists(input_path):
        try:
            os.remove(input_path)
        except OSError:
            pass

    with SyncSessionLocal() as db:
        video = db.get(Video, video_id)
        if not video:
            return
        if ok:
            video.status = "ready"
            video.filename = filename
            video.compressed_size = os.path.getsize(output_path)
        else:
            video.status = "failed"
            if os.path.exists(output_path):
                try:
                    os.remove(output_path)
                except OSError:
                    pass
        db.commit()


def save_upload(raw: bytes, original_name: str) -> tuple[str, float, int]:
    """Sauve l'upload dans un dossier temporaire, renvoie (tmp_path, duration, size)."""
    os.makedirs(TMP_DIR, exist_ok=True)
    ext = os.path.splitext(original_name)[1].lower() or ".mp4"
    import uuid

    tmp_path = os.path.join(TMP_DIR, f"{uuid.uuid4().hex}{ext}")
    with open(tmp_path, "wb") as f:
        f.write(raw)
    duration = ffprobe_duration(tmp_path)
    return tmp_path, duration, len(raw)


def public_url(filename: str) -> str:
    if not filename:
        return ""
    return f"{settings.PUBLIC_BASE_URL}/static/videos/{filename}"
