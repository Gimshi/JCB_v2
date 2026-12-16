import { createHmac, timingSafeEqual } from "node:crypto";
import type { Role } from "@prisma/client";

export const SESSION_COOKIE = "jcb_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 jam

export interface SessionPayload {
  uid: string;
  email: string;
  name: string;
  role: Role;
  exp: number; // epoch detik
}

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 16) {
    throw new Error("AUTH_SECRET belum diatur (minimal 16 karakter).");
  }
  return value;
}

function sign(body: string): string {
  return createHmac("sha256", secret()).update(body).digest("base64url");
}

export function createSessionToken(
  user: Omit<SessionPayload, "exp">,
  now = Date.now(),
): string {
  const payload: SessionPayload = { ...user, exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): SessionPayload | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;

  let expected: Buffer;
  try {
    expected = Buffer.from(sign(body));
  } catch {
    return null; // AUTH_SECRET tidak valid -> tolak semua sesi
  }
  const given = Buffer.from(sig);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp * 1000 <= now) return null;
    if (!payload.uid || !payload.role) return null;
    return payload;
  } catch {
    return null;
  }
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return undefined;
}
