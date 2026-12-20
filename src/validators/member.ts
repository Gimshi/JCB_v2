import { z } from "zod";
import { normalizeWa } from "@/lib/phone";
import { dateString, paginationQuery } from "@/validators/common";

const wibDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function getWibToday(): string {
  return wibDate.format(new Date());
}

export const memberRegistrationBody = z.object({
  fullName: z
    .string({ error: "Nama lengkap wajib diisi." })
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(150, "Nama lengkap maksimal 150 karakter."),
  birthDate: z
    .string({ error: "Tanggal lahir wajib diisi." })
    .pipe(dateString)
    .refine((v) => v <= getWibToday(), "Tanggal lahir tidak boleh di masa depan."),
  residence: z
    .string({ error: "Tempat tinggal wajib diisi." })
    .trim()
    .min(3, "Tempat tinggal minimal 3 karakter.")
    .max(300, "Tempat tinggal maksimal 300 karakter."),
  waNumber: z
    .string({ error: "Nomor WhatsApp wajib diisi." })
    .trim()
    .transform((v, ctx) => {
      const normalized = normalizeWa(v);
      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message: "Nomor WhatsApp tidak valid. Gunakan awalan 08 atau +628 (10-15 digit).",
        });
        return z.NEVER;
      }
      return normalized;
    }),
  /** Honeypot anti-spam: harus kosong. */
  website: z.string().optional(),
});

export type MemberRegistrationBody = z.infer<typeof memberRegistrationBody>;

export const adminMemberListQuery = paginationQuery.extend({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  q: z
    .string()
    .trim()
    .max(100, "Kata kunci maksimal 100 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export type AdminMemberListQuery = z.infer<typeof adminMemberListQuery>;

export const memberDecisionBody = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("approve"),
  }),
  z.object({
    action: z.literal("reject"),
    reason: z
      .string({ error: "Alasan penolakan wajib diisi." })
      .trim()
      .min(3, "Alasan penolakan minimal 3 karakter.")
      .max(500, "Alasan penolakan maksimal 500 karakter."),
  }),
]);

export type MemberDecisionBody = z.infer<typeof memberDecisionBody>;
