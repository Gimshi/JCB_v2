import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { QuotaExceededError } from "@/services/cardNumberService";
import {
  approveRegistration,
  InvalidStatusTransitionError,
  rejectRegistration,
} from "@/services/memberService";
import { memberDecisionBody } from "@/validators/member";

type Ctx = { params: Promise<{ id: string }> };

const NOT_FOUND = () => fail("NOT_FOUND", "Pendaftaran kartu jemaat tidak ditemukan.", 404);

/** Admin: setujui atau tolak pendaftaran kartu jemaat. */
export async function PATCH(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request, ["SUPER_ADMIN"]);
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    const json = await readJson(request);
    if (json === undefined) {
      return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);
    }

    const parsed = memberDecisionBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);

    const result =
      parsed.data.action === "approve"
        ? await approveRegistration(id)
        : await rejectRegistration(id, parsed.data.reason);

    return result ? ok(result) : NOT_FOUND();
  } catch (err) {
    if (err instanceof QuotaExceededError) {
      return fail("QUOTA_EXCEEDED", err.message, 409);
    }
    if (err instanceof InvalidStatusTransitionError) {
      return fail("INVALID_STATUS", err.message, 409);
    }
    return serverError(err);
  }
}
