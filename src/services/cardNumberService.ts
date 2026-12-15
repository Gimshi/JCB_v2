import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";

export const MAX_MONTHLY_QUOTA = 99;

export class QuotaExceededError extends Error {
  constructor() {
    super("Kuota kartu bulan ini penuh, coba lagi bulan depan");
    this.name = "QuotaExceededError";
  }
}

const wibYearMonth = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
});

/** Periode "YYYY-MM" berdasarkan zona waktu Asia/Jakarta. */
export function getWibPeriod(date = new Date()): string {
  return wibYearMonth.format(date).slice(0, 7);
}

/** Token acak URL-safe (43 karakter). */
export function generateCardToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Increment nomor urut bulanan secara atomik di dalam transaksi DB.
 * Melempar QuotaExceededError jika melebihi 99 agar transaksi di-rollback.
 */
export async function nextCardNumber(
  tx: Prisma.TransactionClient,
  now = new Date(),
): Promise<string> {
  const period = getWibPeriod(now);

  const rows = await tx.$queryRaw<{ lastNumber: number }[]>`
    INSERT INTO "card_sequences" ("period", "lastNumber")
    VALUES (${period}, 1)
    ON CONFLICT ("period")
    DO UPDATE SET "lastNumber" = "card_sequences"."lastNumber" + 1
    RETURNING "lastNumber"
  `;

  const lastNumber = rows[0]?.lastNumber ?? 0;
  if (lastNumber > MAX_MONTHLY_QUOTA) {
    throw new QuotaExceededError();
  }

  return `${period}-${String(lastNumber).padStart(2, "0")}`;
}
