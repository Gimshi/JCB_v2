export interface NavItem {
  href: string;
  label: string;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Beranda" },
  { href: "/gereja", label: "Gereja" },
  { href: "/ibadah", label: "Ibadah" },
  { href: "/warta", label: "Warta" },
  { href: "/pelayanan", label: "Pelayanan" },
];

export const SERVICE_NAV_ITEMS: NavItem[] = [
  { href: "/kartu-jemaat", label: "Daftar Kartu Jemaat" },
];

export function isNavActive(pathname: string, href: string): boolean {
  const normalized = pathname.replace(/\/$/, "") || "/";
  return href === "/" ? normalized === "/" : normalized.startsWith(href);
}
