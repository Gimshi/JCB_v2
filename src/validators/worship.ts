import { z } from "zod";
import { WorshipCategory } from "@prisma/client";
import { dateString, timeString } from "@/validators/common";

/** Label tampilan (dipakai frontend) <-> enum database. */
export const CATEGORY_LABEL: Record<WorshipCategory, string> = {
  IBADAH_RAYA: "Ibadah Raya",
  YOUTH_PEMUDA: "Youth & Pemuda",
  ANAK_KELUARGA: "Anak & Keluarga",
  DOA_PUASA: "Doa & Puasa",
};

const LABEL_TO_CATEGORY = new Map<string, WorshipCategory>(
  (Object.entries(CATEGORY_LABEL) as [WorshipCategory, string][]).flatMap(([code, label]) => [
    [label, code],
    [code, code],
  ]),
);

/** Terima label ("Ibadah Raya") maupun kode enum ("IBADAH_RAYA"). */
export const categoryInput = z
  .string()
  .transform((v, ctx) => {
    const found = LABEL_TO_CATEGORY.get(v.trim());
    if (!found) {
      ctx.addIssue({ code: "custom", message: "Kategori tidak dikenal." });
      return z.NEVER;
    }
    return found;
  });

const requiredText = (label: string, max: number) =>
  z
    .string({ error: `${label} wajib diisi.` })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(max, `${label} maksimal ${max} karakter.`);

export const scheduleBody = z.object({
  title: requiredText("Judul", 150),
  category: categoryInput,
  date: dateString,
  time: timeString,
  location: requiredText("Tempat", 200),
  speaker: requiredText("Pembicara", 150),
});

export type ScheduleBody = z.infer<typeof scheduleBody>;

export const scheduleListQuery = z
  .object({
    category: categoryInput.optional(),
    from: dateString.optional(),
    to: dateString.optional(),
    limit: z.coerce.number().int().min(1).max(200).default(100),
    /** `all=1` menyertakan jadwal yang sudah lewat (untuk tabel admin). */
    all: z.enum(["0", "1"]).default("0"),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: "`from` tidak boleh setelah `to`.",
    path: ["from"],
  });

export type ScheduleListQuery = z.infer<typeof scheduleListQuery>;
