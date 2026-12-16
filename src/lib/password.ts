import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** Format: scrypt$<salt hex>$<hash hex>. Dipakai juga oleh seeder. */
export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(plain, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(plain: string, stored: string | null | undefined): boolean {
  // Selalu lakukan satu kali scrypt agar waktu respons tidak membocorkan keberadaan akun.
  const [scheme, salt, hash] = (stored ?? "scrypt$00$00").split("$");
  const expected = Buffer.from(hash ?? "", "hex");
  const actual = scryptSync(plain, salt ?? "", expected.length || 64);
  if (!stored || scheme !== "scrypt" || expected.length === 0) return false;
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
