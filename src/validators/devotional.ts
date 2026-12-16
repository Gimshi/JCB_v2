import { z } from "zod";
import { dateString, paginationQuery } from "@/validators/common";

export const devotionalBody = z.object({
  title: z
    .string({ error: "Judul renungan wajib diisi." })
    .trim()
    .min(1, "Judul renungan wajib diisi.")
    .max(200, "Judul renungan maksimal 200 karakter."),
  date: dateString,
  verse: z
    .string()
    .trim()
    .max(150, "Referensi ayat maksimal 150 karakter.")
    .optional()
    .default(""),
  content: z
    .string({ error: "Isi renungan wajib diisi." })
    .trim()
    .min(1, "Isi renungan wajib diisi.")
    .max(20000, "Isi renungan maksimal 20.000 karakter."),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
});

export type DevotionalBody = z.infer<typeof devotionalBody>;

export const devotionalListQuery = paginationQuery.extend({
  all: z.enum(["0", "1"]).default("0"),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  q: z
    .string()
    .trim()
    .max(100, "Kata kunci maksimal 100 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export type DevotionalListQuery = z.infer<typeof devotionalListQuery>;
