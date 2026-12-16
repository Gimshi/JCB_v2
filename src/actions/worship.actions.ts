"use server";

import { revalidatePath } from "next/cache";
import { zodFieldErrors, type ApiResult } from "@/lib/api";
import { authorize } from "@/lib/auth";
import {
  createSchedule,
  deleteSchedule,
  updateSchedule,
  type WorshipScheduleDto,
} from "@/services/worshipService";
import { scheduleBody } from "@/validators/worship";

export async function createScheduleAction(
  input: unknown,
): Promise<ApiResult<WorshipScheduleDto>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  const parsed = scheduleBody.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Data jadwal tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      },
    };
  }

  try {
    const data = await createSchedule(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/jadwal-ibadah");
    return { ok: true, data };
  } catch (err) {
    console.error("[worship.actions:create]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal menyimpan jadwal ibadah." },
    };
  }
}

export async function updateScheduleAction(
  id: string,
  input: unknown,
): Promise<ApiResult<WorshipScheduleDto>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  const parsed = scheduleBody.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Data jadwal tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      },
    };
  }

  try {
    const data = await updateSchedule(id, parsed.data);
    if (!data) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Jadwal tidak ditemukan." },
      };
    }
    revalidatePath("/");
    revalidatePath("/admin/jadwal-ibadah");
    return { ok: true, data };
  } catch (err) {
    console.error("[worship.actions:update]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal memperbarui jadwal ibadah." },
    };
  }
}

export async function deleteScheduleAction(id: string): Promise<ApiResult<{ id: string }>> {
  const auth = await authorize();
  if (!auth.ok) return auth;

  try {
    const deleted = await deleteSchedule(id);
    if (!deleted) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Jadwal tidak ditemukan." },
      };
    }
    revalidatePath("/");
    revalidatePath("/admin/jadwal-ibadah");
    return { ok: true, data: { id } };
  } catch (err) {
    console.error("[worship.actions:delete]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal menghapus jadwal ibadah." },
    };
  }
}
