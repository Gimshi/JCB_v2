import type { BadgeVariant } from "@/components/ui/atoms/Badge";
import type { WorshipCategory } from "@/types";

/** Warna badge per kategori ibadah agar bisa dibedakan sekilas (kontras teks tetap >= 4.5:1). */
const VARIANT: Record<WorshipCategory, BadgeVariant> = {
  "Ibadah Raya": "sand",
  "Youth & Pemuda": "sky",
  "Anak & Keluarga": "success",
  "Doa & Puasa": "violet",
};

export function categoryBadgeVariant(category: WorshipCategory | undefined): BadgeVariant {
  return VARIANT[category ?? "Ibadah Raya"];
}
