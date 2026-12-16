import { z } from "zod";
import { DEPARTMENT_KEYS } from "@/lib/departments";
import { normalizeWa } from "@/lib/phone";
import { paginationQuery } from "@/validators/common";

export const serviceApplicationBody = z.object({
  fullName: z
    .string({ error: "Nama lengkap wajib diisi." })
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(150, "Nama lengkap maksimal 150 karakter."),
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
  email: z
    .string({ error: "Email wajib diisi." })
    .trim()
    .toLowerCase()
    .email("Format email tidak valid.")
    .max(200, "Email maksimal 200 karakter."),
  department: z.enum(DEPARTMENT_KEYS, { error: "Pilih departemen yang valid." }),
  cgName: z
    .string()
    .trim()
    .max(150, "Nama CG maksimal 150 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  /** Honeypot anti-spam: harus kosong. */
  website: z.string().optional(),
});

export type ServiceApplicationBody = z.infer<typeof serviceApplicationBody>;

export const serviceStatusBody = z.object({
  status: z.enum(["NEW", "CONTACTED", "DONE"], { error: "Status tidak valid." }),
});

export const serviceListQuery = paginationQuery.extend({
  status: z.enum(["NEW", "CONTACTED", "DONE"]).optional(),
});

export type ServiceListQuery = z.infer<typeof serviceListQuery>;
