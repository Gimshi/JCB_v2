/**
 * Siapkan database test: buat (jika belum ada) lalu jalankan migrasi.
 *   npm run test:db:setup
 *
 * Membutuhkan role Postgres yang boleh CREATE DATABASE. Jika tidak, buat database
 * `<nama>_test` secara manual lalu jalankan skrip ini lagi.
 */
import { execFileSync } from "node:child_process";
import { TEST_DATABASE_URL } from "./env";

const url = new URL(TEST_DATABASE_URL);
const dbName = url.pathname.replace(/^\//, "");
const adminUrl = new URL(TEST_DATABASE_URL);
adminUrl.pathname = "/postgres";
adminUrl.search = "";

async function ensureDatabase() {
  const { PrismaClient } = await import("@prisma/client");
  const admin = new PrismaClient({ datasources: { db: { url: adminUrl.toString() } } });
  try {
    const rows = await admin.$queryRawUnsafe<{ exists: boolean }[]>(
      `SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = '${dbName.replace(/'/g, "''")}') AS "exists"`,
    );
    if (!rows[0]?.exists) {
      await admin.$executeRawUnsafe(`CREATE DATABASE "${dbName.replace(/"/g, '""')}"`);
      console.log(`[test:db] Database ${dbName} dibuat.`);
    }
  } finally {
    await admin.$disconnect();
  }
}

export function migrateTestDatabase() {
  execFileSync("npx", ["prisma", "migrate", "deploy"], {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
  });
}

if (process.argv[1]?.endsWith("setup-db.ts")) {
  ensureDatabase()
    .then(migrateTestDatabase)
    .then(() => console.log(`[test:db] Siap: ${dbName}`))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
