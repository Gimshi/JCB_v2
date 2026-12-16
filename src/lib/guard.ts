import { createHash, timingSafeEqual } from "node:crypto";
import type { Role } from "@prisma/client";
import { fail } from "@/lib/api";
import { readCookie, SESSION_COOKIE, verifySessionToken } from "@/lib/session";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/**
 * Guard endpoint admin: lolos bila ada sesi login admin yang valid (cookie),
 * atau header `x-admin-key` sama dengan env `ADMIN_API_KEY` (untuk skrip/integrasi).
 *
 * Kembalikan `Response` (401/500) jika ditolak, atau `null` jika lolos.
 *
 *   const denied = requireAdmin(request);
 *   if (denied) return denied;
 */
export function requireAdmin(
  request: Request,
  allowedRoles: Role[] = ["SUPER_ADMIN", "ADMIN_ACARA"],
): Response | null {
  const session = verifySessionToken(readCookie(request.headers.get("cookie"), SESSION_COOKIE));
  if (session) {
    return allowedRoles.includes(session.role)
      ? null
      : fail("FORBIDDEN", "Anda tidak memiliki akses untuk endpoint ini.", 403);
  }

  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    return fail("SERVER_MISCONFIGURED", "ADMIN_API_KEY belum diatur di server.", 500);
  }

  const provided = request.headers.get("x-admin-key") ?? "";
  // Hash dulu agar panjang sama; timingSafeEqual melempar error jika beda panjang.
  const valid = timingSafeEqual(digest(provided), digest(expected));
  if (!valid) {
    return fail("UNAUTHORIZED", "Akses admin diperlukan.", 401);
  }
  return null;
}
