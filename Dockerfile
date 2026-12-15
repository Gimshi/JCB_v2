# ---- Base: Node + OpenSSL (dibutuhkan Prisma) + Bun (package manager proyek) ----
FROM docker.io/library/node:24-bookworm-slim AS base
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY --from=docker.io/oven/bun:1 /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app

# ---- Deps: install dependency (cache layer terpisah) ----
FROM base AS deps
COPY package.json bun.lock ./
COPY prisma ./prisma
RUN bun install --frozen-lockfile

# ---- Build ----
FROM deps AS build
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# URL dummy: hanya agar `prisma generate` lolos; tidak ada koneksi saat build.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" node_modules/.bin/prisma generate \
    && bun run build

# ---- Runtime ----
FROM base AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    STORAGE_DIR=/data/storage

COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --from=build --chown=node:node /app/next.config.ts ./next.config.ts
# Hanya dibutuhkan seeder opsional (SEED_ON_START=1); file ini tidak punya dependensi lain.
COPY --from=build --chown=node:node /app/src/lib/storage.ts ./src/lib/storage.ts
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/entrypoint.sh

# Jalankan sebagai user non-root; /data menyimpan file unggahan (mount volume di sini).
RUN mkdir -p /data/storage && chown node:node /data /data/storage
USER node

VOLUME ["/data/storage"]
EXPOSE 3000
ENTRYPOINT ["entrypoint.sh"]
CMD ["node_modules/.bin/next", "start"]
