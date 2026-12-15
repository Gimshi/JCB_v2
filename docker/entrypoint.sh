#!/bin/sh
set -e

# Terapkan migrasi database yang belum jalan (aman dijalankan berulang).
echo "[entrypoint] Menjalankan migrasi database..."
node_modules/.bin/prisma migrate deploy

# Opsional: isi akun admin awal + data contoh (idempoten). Jangan aktifkan di production.
if [ "${SEED_ON_START:-0}" = "1" ]; then
  echo "[entrypoint] Menjalankan seeder..."
  bun run prisma/seed.ts
fi

echo "[entrypoint] Menjalankan aplikasi..."
exec "$@"
