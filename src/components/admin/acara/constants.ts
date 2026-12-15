import type { EventStatus } from "@/types";

export const EVENT_CATEGORIES = [
  "Ibadah Raya",
  "Youth & Teens",
  "Doa & Puasa",
  "Anak & Balita",
  "Seminar & Pembinaan",
  "Diakonia & Misi",
];

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  PUBLISHED: "Dipublikasikan",
  DRAFT: "Draf",
  ARCHIVED: "Diarsipkan",
};

export const EVENT_STATUS_BADGE: Record<EventStatus, string> = {
  PUBLISHED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  DRAFT: "bg-secondary-container text-secondary border-secondary/20",
  ARCHIVED: "bg-surface-container text-on-surface-variant border-outline-variant/50",
};

export function toDatetimeLocal(value?: string | Date | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function slugifyEventTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
}
