import type { Role } from "@prisma/client";

/** SUPER_ADMIN: semua menu. ADMIN_ACARA: konten publik saja (tanpa data pribadi jemaat). */
const ADMIN_ACARA_PATHS = ["/admin/jadwal-ibadah", "/admin/warta", "/admin/saat-teduh"];

export function canAccessPath(role: Role, pathname: string): boolean {
  const path = pathname.replace(/\/$/, "") || "/";
  if (role === "SUPER_ADMIN") return true;
  if (path === "/admin") return true;
  return ADMIN_ACARA_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
}
