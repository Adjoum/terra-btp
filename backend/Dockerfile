FROM python:3.12-slim

# ffmpeg + ffprobe : indispensables pour la compression vidéo
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg \
    && rm -rf /var/lib/apt/lists/*

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

# Dossiers médias (à monter en volume / disque persistant en production)
RUN mkdir -p static/uploads static/videos

EXPOSE 8000

# $PORT est fourni par Render ; 8000 par défaut en local.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
