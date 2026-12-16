"use server";

import { revalidatePath } from "next/cache";
import { zodFieldErrors, type ApiResult } from "@/lib/api";
import { authorize } from "@/lib/auth";
import { QuotaExceededError } from "@/services/cardNumberService";
import {
  approveRegistration,
  InvalidStatusTransitionError,
  rejectRegistration,
  type AdminMemberDto,
} from "@/services/memberService";
import { memberDecisionBody } from "@/validators/member";

export async function approveMemberAction(id: string): Promise<ApiResult<AdminMemberDto>> {
  const auth = await authorize(["SUPER_ADMIN"]);
  if (!auth.ok) return auth;

  try {
    const data = await approveRegistration(id);
    if (!data) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Pendaftaran kartu jemaat tidak ditemukan." },
      };
    }
    revalidatePath("/admin/kartu-jemaat");
    return { ok: true, data };
  } catch (err) {
    if (err instanceof QuotaExceededError) {
      return { ok: false, error: { code: "QUOTA_EXCEEDED", message: err.message } };
    }
    if (err instanceof InvalidStatusTransitionError) {
      return { ok: false, error: { code: "INVALID_STATUS", message: err.message } };
    }
    console.error("[member.actions:approve]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal menyetujui pendaftaran kartu." },
    };
  }
}

export async function rejectMemberAction(
  id: string,
  reason: string,
): Promise<ApiResult<AdminMemberDto>> {
  const auth = await authorize(["SUPER_ADMIN"]);
  if (!auth.ok) return auth;

  const parsed = memberDecisionBody.safeParse({ action: "reject", reason });
  if (!parsed.success || parsed.data.action !== "reject") {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Alasan penolakan tidak valid.",
        fieldErrors: !parsed.success ? zodFieldErrors(parsed.error) : undefined,
      },
    };
  }

  try {
    const data = await rejectRegistration(id, parsed.data.reason);
    if (!data) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Pendaftaran kartu jemaat tidak ditemukan." },
      };
    }
    revalidatePath("/admin/kartu-jemaat");
    return { ok: true, data };
  } catch (err) {
    if (err instanceof InvalidStatusTransitionError) {
      return { ok: false, error: { code: "INVALID_STATUS", message: err.message } };
    }
    console.error("[member.actions:reject]", err);
    return {
      ok: false,
      error: { code: "INTERNAL_ERROR", message: "Gagal menolak pendaftaran kartu." },
    };
  }
}
