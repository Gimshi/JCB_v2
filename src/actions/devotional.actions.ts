"use server";

import { revalidatePath } from "next/cache";
import { zodFieldErrors, type ApiResult } from "@/lib/api";
import { authorize } from "@/lib/auth";
import {
  createDevotional,
  deleteDevotional,
  updateDevotional,
  type DevotionalDto,
} from "@/services/devotionalService";
import { devotionalBody } from "@/validators/devotional";

export async function createDevotionalAction(
  input: unknown,
): Promise<ApiResult<DevotionalDto>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  const parsed = devotionalBody.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Data renungan tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      },
    };
  }

  try {
    const data = await createDevotional(parsed.data);
    revalidatePath("/admin/saat-teduh");
    return { ok: true, data };
  } catch (err) {
    console.error("[devotional.actions:create]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal menyimpan renungan harian." },
    };
  }
}

export async function updateDevotionalAction(
  id: string,
  input: unknown,
): Promise<ApiResult<DevotionalDto>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  const parsed = devotionalBody.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Data renungan tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      },
    };
  }

  try {
    const data = await updateDevotional(id, parsed.data);
    if (!data) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Renungan tidak ditemukan." },
      };
    }
    revalidatePath("/admin/saat-teduh");
    return { ok: true, data };
  } catch (err) {
    console.error("[devotional.actions:update]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal memperbarui renungan harian." },
    };
  }
}

export async function deleteDevotionalAction(id: string): Promise<ApiResult<{ id: string }>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  try {
    const deleted = await deleteDevotional(id);
    if (!deleted) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Renungan tidak ditemukan." },
      };
    }
    revalidatePath("/admin/saat-teduh");
    return { ok: true, data: { id } };
  } catch (err) {
    console.error("[devotional.actions:delete]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal menghapus renungan harian." },
    };
  }
}
