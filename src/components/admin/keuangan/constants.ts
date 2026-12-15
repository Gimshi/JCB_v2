import type { TransactionType } from "@/types";

export const CATEGORIES_BY_TYPE: Record<TransactionType, string[]> = {
  IN: ["Kolekte", "Donasi", "Persembahan", "Persepuluhan", "Lainnya"],
  OUT: ["Operasional", "Diakonia", "Pembangunan", "Acara & Pelayanan", "Lainnya"],
};

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(
    new Date(year, month - 1, 1)
  );
}
