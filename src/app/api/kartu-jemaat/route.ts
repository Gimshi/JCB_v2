import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { DuplicateRegistrationError, registerMember } from "@/services/memberService";
import { memberRegistrationBody } from "@/validators/member";

const REGISTER_LIMIT = 5;
const REGISTER_WINDOW_MS = 15 * 60 * 1000;

/** Publik: pendaftaran kartu jemaat baru (rate-limited + honeypot). */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`kartu-jemaat:${ip}`, REGISTER_LIMIT, REGISTER_WINDOW_MS);
    if (!rate.allowed) {
      return Response.json(
        {
          ok: false,
          error: {
            code: "RATE_LIMITED",
            message: "Terlalu banyak percobaan pendaftaran. Silakan coba lagi nanti.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const json = await readJson(request);
    if (json === undefined) {
      return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);
    }

    if (
      typeof json === "object" &&
      json !== null &&
      "website" in json &&
      typeof (json as { website?: unknown }).website === "string" &&
      ((json as { website: string }).website).trim().length > 0
    ) {
      return fail("SPAM_DETECTED", "Permintaan tidak dapat diproses.", 400);
    }

    const parsed = memberRegistrationBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);

    const created = await registerMember(parsed.data);
    return ok(created, 201);
  } catch (err) {
    if (err instanceof DuplicateRegistrationError) {
      return fail("DUPLICATE_REGISTRATION", err.message, 409);
    }
    return serverError(err);
  }
}
