/**
 * WAJIB di-import paling awal di setiap test yang menyentuh database/storage.
 *
 * Mengisolasi lingkungan test dari data asli:
 *  - DATABASE_URL diarahkan ke database khusus test (nama harus berakhiran `_test`)
 *  - STORAGE_DIR diarahkan ke folder sementara di OS
 *  - AUTH_SECRET / ADMIN_API_KEY memakai nilai test, bukan nilai dari `.env`
 */
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export const TEST_ADMIN_KEY = "test-admin-key-0123456789";
export const TEST_AUTH_SECRET = "test-auth-secret-0123456789abcdef";

function readDotEnv(key: string): string | undefined {
  const file = path.resolve(process.cwd(), ".env");
  if (!existsSync(file)) return undefined;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && m[1] === key) return m[2].replace(/^["']|["']$/g, "");
  }
  return undefined;
}

function resolveTestDatabaseUrl(): string {
  const explicit = process.env.TEST_DATABASE_URL;
  if (explicit) return explicit;

  const base = process.env.DATABASE_URL ?? readDotEnv("DATABASE_URL");
  if (!base) {
    throw new Error(
      "Set TEST_DATABASE_URL (mis. postgresql://user:pass@localhost:5432/jcb_v2_test?schema=public).",
    );
  }
  const url = new URL(base);
  const name = url.pathname.replace(/^\//, "");
  url.pathname = `/${name.endsWith("_test") ? name : `${name}_test`}`;
  return url.toString();
}

const testUrl = resolveTestDatabaseUrl();
const dbName = new URL(testUrl).pathname.replace(/^\//, "");
if (!dbName.endsWith("_test")) {
  throw new Error(
    `Menolak menjalankan test: nama database "${dbName}" tidak berakhiran "_test". ` +
      "Test menghapus seluruh data dan hanya boleh memakai database khusus test.",
  );
}

process.env.DATABASE_URL = testUrl;
process.env.AUTH_SECRET = TEST_AUTH_SECRET;
process.env.ADMIN_API_KEY = TEST_ADMIN_KEY;
const storageDir = mkdtempSync(path.join(tmpdir(), "jcb-test-storage-"));
process.env.STORAGE_DIR = storageDir;
// Bersihkan folder storage sementara saat proses test selesai.
process.on("exit", () => rmSync(storageDir, { recursive: true, force: true }));

export const TEST_DATABASE_URL = testUrl;
export const TEST_STORAGE_DIR = process.env.STORAGE_DIR;
