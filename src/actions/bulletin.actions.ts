"use server";

import { revalidatePath } from "next/cache";
import { zodFieldErrors, type ApiResult } from "@/lib/api";
import { authorize } from "@/lib/auth";
import {
  createBulletin,
  deleteBulletin,
  updateBulletin,
  type BulletinDto,
} from "@/services/bulletinService";
import {
  bulletinMetadataSchema,
  validatePdfFile,
  type ValidatedPdf,
} from "@/validators/bulletin";

export async function createBulletinAction(
  formData: FormData,
): Promise<ApiResult<BulletinDto>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  const metaParsed = bulletinMetadataSchema.safeParse({
    title: formData.get("title") ?? undefined,
    summary: formData.get("summary") ?? undefined,
    publishedAt: formData.get("publishedAt") ?? undefined,
  });

  if (!metaParsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Data warta tidak valid.",
        fieldErrors: zodFieldErrors(metaParsed.error),
      },
    };
  }

  const pdfResult = await validatePdfFile(formData.get("file"));
  if (!pdfResult.ok) {
    return {
      ok: false,
      error: {
        code: pdfResult.code,
        message: pdfResult.message,
        fieldErrors: pdfResult.fieldErrors,
      },
    };
  }

  try {
    const data = await createBulletin(metaParsed.data, pdfResult.data);
    revalidatePath("/warta");
    revalidatePath("/admin/warta");
    return { ok: true, data };
  } catch (err) {
    console.error("[bulletin.actions:create]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal mengunggah warta jemaat." },
    };
  }
}

export async function updateBulletinAction(
  id: string,
  formData: FormData,
): Promise<ApiResult<BulletinDto>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  const metaParsed = bulletinMetadataSchema.safeParse({
    title: formData.get("title") ?? undefined,
    summary: formData.get("summary") ?? undefined,
    publishedAt: formData.get("publishedAt") ?? undefined,
  });

  if (!metaParsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Data warta tidak valid.",
        fieldErrors: zodFieldErrors(metaParsed.error),
      },
    };
  }

  let pdf: ValidatedPdf | undefined;
  const rawFile = formData.get("file");
  const hasUploadedFile =
    rawFile instanceof File ? rawFile.size > 0 || rawFile.name !== "" : rawFile !== null;

  if (hasUploadedFile) {
    const pdfResult = await validatePdfFile(rawFile);
    if (!pdfResult.ok) {
      return {
        ok: false,
        error: {
          code: pdfResult.code,
          message: pdfResult.message,
          fieldErrors: pdfResult.fieldErrors,
        },
      };
    }
    pdf = pdfResult.data;
  }

  try {
    const data = await updateBulletin(id, metaParsed.data, pdf);
    if (!data) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Warta tidak ditemukan." },
      };
    }
    revalidatePath("/warta");
    revalidatePath("/admin/warta");
    return { ok: true, data };
  } catch (err) {
    console.error("[bulletin.actions:update]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal memperbarui warta jemaat." },
    };
  }
}

export async function deleteBulletinAction(id: string): Promise<ApiResult<{ id: string }>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  try {
    const deleted = await deleteBulletin(id);
    if (!deleted) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Warta tidak ditemukan." },
      };
    }
    revalidatePath("/warta");
    revalidatePath("/admin/warta");
    return { ok: true, data: { id } };
  } catch (err) {
    console.error("[bulletin.actions:delete]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal menghapus warta jemaat." },
    };
  }
}
