# ---------- Dépendances ----------
FROM node:20-slim AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci || npm install

# ---------- Build ----------
FROM node:20-slim AS builder
WORKDIR /app
# NEXT_PUBLIC_* est figé au build : passe l'URL de l'API ici.
ARG NEXT_PUBLIC_API_URL=http://localhost:8000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- Exécution ----------
FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Sortie "standalone" : serveur minimal + assets
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# sharp : requis par l'optimisation d'images de Next en mode standalone
RUN npm install --no-save sharp

# Utilisateur non-root fourni par l'image node
USER node

EXPOSE 3000
CMD ["node", "server.js"]