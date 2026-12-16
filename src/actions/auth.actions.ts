"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { zodFieldErrors, type ApiResult } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit } from "@/lib/rateLimit";
import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/session";
import { loginBody } from "@/validators/auth";

const GENERIC_ERROR = "Email atau kata sandi salah.";

export async function loginAction(input: unknown): Promise<ApiResult<{ redirectTo: string }>> {
  const parsed = loginBody.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Data login tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      },
    };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const limit = checkRateLimit(`login:${ip}:${parsed.data.email}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: {
        code: "RATE_LIMITED",
        message: `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(limit.retryAfterSeconds / 60)} menit.`,
      },
    };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    const valid = verifyPassword(parsed.data.password, user?.passwordHash);
    if (!user || !valid) {
      return { ok: false, error: { code: "INVALID_CREDENTIALS", message: GENERIC_ERROR } };
    }

    const token = createSessionToken({
      uid: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      // Ikuti protokol asli request (di balik proxy HTTPS => secure; HTTP biasa/Docker lokal => tidak).
      secure: h.get("x-forwarded-proto") === "https",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });

    await prisma.auditLog.create({
      data: { action: "LOGIN", userId: user.id, ipAddress: ip === "unknown" ? null : ip },
    });
    return { ok: true, data: { redirectTo: "/admin" } };
  } catch (err) {
    console.error("[auth.actions:login]", err);
    return { ok: false, error: { code: "INTERNAL_ERROR", message: "Gagal memproses login." } };
  }
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}
