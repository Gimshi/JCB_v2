import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import type { ApiResult } from "@/lib/api";
import { canAccessPath } from "@/lib/access";
import { SESSION_COOKIE, verifySessionToken, type SessionPayload } from "@/lib/session";

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** Untuk halaman/layout admin: arahkan ke /login bila belum masuk. */
export async function requireSession(pathname?: string): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (pathname && !canAccessPath(session.role, pathname)) redirect("/admin");
  return session;
}

type Denied = Extract<ApiResult<never>, { ok: false }>;

/**
 * Untuk server action: kembalikan hasil gagal (bukan throw) bila tidak berhak.
 *   const auth = await authorize(); if (!auth.ok) return auth;
 */
export async function authorize(
  allowed: Role[] = ["SUPER_ADMIN", "ADMIN_ACARA"],
): Promise<{ ok: true; session: SessionPayload } | Denied> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: { code: "UNAUTHORIZED", message: "Sesi berakhir. Silakan masuk kembali." } };
  }
  if (!allowed.includes(session.role)) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Anda tidak memiliki akses untuk aksi ini." } };
  }
  return { ok: true, session };
}
