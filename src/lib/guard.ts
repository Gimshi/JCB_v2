import { createHash, timingSafeEqual } from "node:crypto";
import { fail } from "@/lib/api";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/**
 * Guard sementara untuk endpoint admin: header `x-admin-key` harus sama dengan
 * env `ADMIN_API_KEY`. Akan diganti auth/session sesungguhnya nanti.
 *
 * Kembalikan `Response` (401/500) jika ditolak, atau `null` jika lolos.
 *
 *   const denied = requireAdmin(request);
 *   if (denied) return denied;
 */
export function requireAdmin(request: Request): Response | null {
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
