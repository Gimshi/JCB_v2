"use server";

import { revalidatePath } from "next/cache";
import { zodFieldErrors, type ApiResult } from "@/lib/api";
import { authorize } from "@/lib/auth";
import {
  deleteApplication,
  updateApplicationStatus,
  type ServiceApplicationDto,
} from "@/services/serviceApplicationService";
import { serviceStatusBody } from "@/validators/service";

export async function updateServiceStatusAction(
  id: string,
  status: string,
): Promise<ApiResult<ServiceApplicationDto>> {
  const auth = await authorize(["SUPER_ADMIN"]);
  if (!auth.ok) return auth;

  const parsed = serviceStatusBody.safeParse({ status });
  if (!parsed.success) {
    return {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: "Status tidak valid.", fieldErrors: zodFieldErrors(parsed.error) },
    };
  }
  try {
    const data = await updateApplicationStatus(id, parsed.data.status);
    if (!data) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Pendaftaran pelayanan tidak ditemukan." } };
    }
    revalidatePath("/admin/pelayanan");
    revalidatePath("/admin");
    return { ok: true, data };
  } catch (err) {
    console.error("[service.actions:status]", err);
    return { ok: false, error: { code: "INTERNAL_ERROR", message: "Gagal memperbarui status." } };
  }
}

export async function deleteServiceApplicationAction(id: string): Promise<ApiResult<{ id: string }>> {
  const auth = await authorize(["SUPER_ADMIN"]);
  if (!auth.ok) return auth;
  try {
    if (!(await deleteApplication(id))) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Pendaftaran pelayanan tidak ditemukan." } };
    }
    revalidatePath("/admin/pelayanan");
    revalidatePath("/admin");
    return { ok: true, data: { id } };
  } catch (err) {
    console.error("[service.actions:delete]", err);
    return { ok: false, error: { code: "INTERNAL_ERROR", message: "Gagal menghapus pendaftaran." } };
  }
}
