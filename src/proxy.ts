import { NextResponse, type NextRequest } from "next/server";
import { canAccessPath } from "@/lib/access";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/** Lapis pertama proteksi: /admin wajib login; /login dilewati bila sudah login. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/admin")) {
    if (!session) return NextResponse.redirect(new URL("/login", request.url));
    if (!canAccessPath(session.role, pathname)) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
