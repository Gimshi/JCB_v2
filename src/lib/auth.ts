import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiResult } from "@/lib/api";
import { SESSION_COOKIE, verifySessionToken, type SessionPayload } from "@/lib/session";

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** Untuk halaman/layout admin: arahkan ke /login bila belum masuk. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

type Denied = Extract<ApiResult<never>, { ok: false }>;

/**
 * Untuk server action: kembalikan hasil gagal (bukan throw) bila tidak berhak.
 *   const auth = await authorize(); if (!auth.ok) return auth;
 */
export async function authorize(): Promise<{ ok: true; session: SessionPayload } | Denied> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: { code: "UNAUTHORIZED", message: "Sesi berakhir. Silakan masuk kembali." } };
  }
  return { ok: true, session };
}
