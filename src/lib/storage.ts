import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** Antarmuka penyimpanan file. Adapter lokal dulu; mudah diganti Supabase/S3. */
export interface FileStorage {
  put(key: string, data: Uint8Array): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  /** Idempoten: tidak error jika file sudah tidak ada. */
  delete(key: string): Promise<void>;
}

// Hanya huruf/angka/titik/strip/underscore, dipisah "/" untuk subfolder.
const SAFE_KEY = /^[A-Za-z0-9_-][A-Za-z0-9._-]*(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)*$/;

/** Buat key acak yang tidak bisa ditebak, mis. "warta/3f2a....pdf". */
export function generateStorageKey(folder: string, ext: string): string {
  return `${folder}/${randomUUID()}.${ext.replace(/^\./, "")}`;
}

class LocalStorage implements FileStorage {
  private root: string;

  constructor(root: string) {
    this.root = path.resolve(root);
  }

  private resolve(key: string): string {
    if (!SAFE_KEY.test(key) || key.includes("..")) {
      throw new Error(`Storage key tidak valid: ${key}`);
    }
    const full = path.resolve(this.root, key);
    if (!full.startsWith(this.root + path.sep)) {
      throw new Error(`Storage key keluar dari root: ${key}`);
    }
    return full;
  }

  async put(key: string, data: Uint8Array): Promise<void> {
    const full = this.resolve(key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, data);
  }

  async get(key: string): Promise<Buffer | null> {
    try {
      return await readFile(this.resolve(key));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw err;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolve(key), { force: true });
  }
}

export const storage: FileStorage = new LocalStorage(process.env.STORAGE_DIR ?? "storage");
