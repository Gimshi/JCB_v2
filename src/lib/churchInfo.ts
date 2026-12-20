import type { WorshipCategory } from "@/types";

/** Identitas gereja: sumber tunggal untuk teks publik (beranda, profil, footer). */
export const CHURCH = {
  name: "Gereja Kasih Anugerah JCB Permata",
  shortName: "JCB Permata",
  address: "Kawasan Ruko Permata, Jl. Raya Bekasi, Cakung / Bekasi",
} as const;

export interface WeeklyService {
  label: string;
  category: WorshipCategory;
  day: "Minggu" | "Sabtu" | "Rabu";
  /** Format tampilan "HH.mm" (WIB). */
  time: string;
}

/**
 * Jadwal rutin mingguan (statis). Dipakai footer "Temui Kami", beranda, dan profil gereja
 * supaya jam yang tampil selalu sama. Jadwal bertanggal/pembicara tetap dikelola admin di database.
 */
export const WEEKLY_SERVICES: readonly WeeklyService[] = [
  { label: "Ibadah Raya I", category: "Ibadah Raya", day: "Minggu", time: "07.30" },
  { label: "Ibadah Raya II", category: "Ibadah Raya", day: "Minggu", time: "10.00" },
  { label: "Youth & Remaja", category: "Youth & Pemuda", day: "Sabtu", time: "17.00" },
  { label: "Doa & Puasa", category: "Doa & Puasa", day: "Rabu", time: "19.00" },
];

/** Contoh: "Minggu 07.30 & 10.00 WIB". Null jika kategori tidak punya jadwal rutin. */
export function weeklySummary(category: WorshipCategory): string | null {
  const items = WEEKLY_SERVICES.filter((s) => s.category === category);
  if (items.length === 0) return null;
  const byDay = new Map<string, string[]>();
  for (const s of items) byDay.set(s.day, [...(byDay.get(s.day) ?? []), s.time]);
  return [...byDay].map(([day, times]) => `${day} ${times.join(" & ")} WIB`).join(" • ");
}
