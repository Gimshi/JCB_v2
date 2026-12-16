import { ok, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { listAdminRegistrations } from "@/services/memberService";
import { adminMemberListQuery } from "@/validators/member";

/** Admin: daftar pendaftaran kartu jemaat dengan filter status, pencarian, dan hitungan per status. */
export async function GET(request: Request) {
  const denied = requireAdmin(request, ["SUPER_ADMIN"]);
  if (denied) return denied;

  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = adminMemberListQuery.safeParse(params);
    if (!parsed.success) return validationFail(parsed.error);
    return ok(await listAdminRegistrations(parsed.data));
  } catch (err) {
    return serverError(err);
  }
}
