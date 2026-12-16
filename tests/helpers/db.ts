import "./env";
import { prisma } from "@/lib/prisma";

const TABLES = [
  "audit_logs",
  "users",
  "worship_schedules",
  "bulletins",
  "member_registrations",
  "card_sequences",
  "devotionals",
  "service_applications",
];

/** Kosongkan seluruh tabel aplikasi (bukan `_prisma_migrations`). Hanya aman di DB `_test`. */
export async function resetDatabase(): Promise<void> {
  const list = TABLES.map((t) => `"${t}"`).join(", ");
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`);
}

export { prisma };
