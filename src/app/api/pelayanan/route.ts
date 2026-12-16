import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  createApplication,
  DuplicateApplicationError,
  listApplications,
} from "@/services/serviceApplicationService";
import { serviceApplicationBody, serviceListQuery } from "@/validators/service";

/** Publik: kirim formulir komitmen pelayanan (rate-limited + honeypot). */
export async function POST(request: Request) {
  try {
    const rate = checkRateLimit(`pelayanan:${getClientIp(request)}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return Response.json(
        { ok: false, error: { code: "RATE_LIMITED", message: "Terlalu banyak percobaan. Silakan coba lagi nanti." } },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const json = await readJson(request);
    if (json === undefined) return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);

    const parsed = serviceApplicationBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return fail("SPAM_DETECTED", "Permintaan tidak dapat diproses.", 400);
    }

    return ok(await createApplication(parsed.data), 201);
  } catch (err) {
    if (err instanceof DuplicateApplicationError) return fail("DUPLICATE_APPLICATION", err.message, 409);
    return serverError(err);
  }
}

/** Admin (SUPER_ADMIN): daftar pendaftar pelayanan. */
export async function GET(request: Request) {
  const denied = requireAdmin(request, ["SUPER_ADMIN"]);
  if (denied) return denied;
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = serviceListQuery.safeParse(params);
    if (!parsed.success) return validationFail(parsed.error);
    return ok(await listApplications(parsed.data));
  } catch (err) {
    return serverError(err);
  }
}
