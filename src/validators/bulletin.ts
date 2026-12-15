import { z } from "zod";
import { dateString, paginationQuery } from "@/validators/common";

export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // %PDF-

export const bulletinListQuery = paginationQuery.extend({
  q: z
    .string()
    .trim()
    .max(100, "Kata kunci maksimal 100 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export type BulletinListQuery = z.infer<typeof bulletinListQuery>;

export const bulletinMetadataSchema = z.object({
  title: z
    .string({ error: "Judul warta wajib diisi." })
    .trim()
    .min(1, "Judul warta wajib diisi.")
    .max(200, "Judul warta maksimal 200 karakter."),
  summary: z
    .string()
    .trim()
    .max(2000, "Ringkasan maksimal 2000 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  publishedAt: dateString,
});

export type BulletinMetadata = z.infer<typeof bulletinMetadataSchema>;

export interface ValidatedPdf {
  bytes: Uint8Array;
  fileName: string;
  fileSize: number;
  mimeType: "application/pdf";
}

export type PdfValidationResult =
  | { ok: true; data: ValidatedPdf }
  | { ok: false; code: string; message: string; status: number; fieldErrors?: Record<string, string[]> };

function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < PDF_MAGIC.length) return false;
  return PDF_MAGIC.every((b, idx) => bytes[idx] === b);
}

export function sanitizePdfFileName(rawName: string): string {
  const cleaned = rawName.replace(/[/\\"\r\n]/g, "_").trim().slice(0, 200);
  if (!cleaned) return "warta.pdf";
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export async function validatePdfFile(file: unknown): Promise<PdfValidationResult> {
  if (!(file instanceof File) || file.size === 0) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "File PDF wajib diunggah.",
      status: 400,
      fieldErrors: { file: ["File PDF wajib diunggah."] },
    };
  }

  if (file.size > MAX_PDF_BYTES) {
    return {
      ok: false,
      code: "FILE_TOO_LARGE",
      message: "Ukuran file maksimal 10 MB.",
      status: 413,
      fieldErrors: { file: ["Ukuran file maksimal 10 MB."] },
    };
  }

  if (file.type !== "application/pdf") {
    return {
      ok: false,
      code: "INVALID_FILE_TYPE",
      message: "File harus bertipe PDF (application/pdf).",
      status: 400,
      fieldErrors: { file: ["File harus bertipe PDF (application/pdf)."] },
    };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasPdfMagicBytes(bytes)) {
    return {
      ok: false,
      code: "INVALID_FILE_TYPE",
      message: "Isi file bukan dokumen PDF yang valid.",
      status: 400,
      fieldErrors: { file: ["Isi file bukan dokumen PDF yang valid."] },
    };
  }

  return {
    ok: true,
    data: {
      bytes,
      fileName: sanitizePdfFileName(file.name),
      fileSize: file.size,
      mimeType: "application/pdf",
    },
  };
}
