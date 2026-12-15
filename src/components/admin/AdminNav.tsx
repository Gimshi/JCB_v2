"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  CalendarDays,
  CalendarRange,
  Wallet,
  FileText,
  BookOpen,
} from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/admin/acara", label: "Manajemen Acara", Icon: CalendarRange },
  { href: "/admin/keuangan", label: "Keuangan", Icon: Wallet },
  { href: "/admin/kartu-jemaat", label: "Kartu Jemaat", Icon: CreditCard },
  { href: "/admin/jadwal-ibadah", label: "Jadwal Ibadah", Icon: CalendarDays },
  { href: "/admin/warta", label: "Warta Jemaat", Icon: FileText },
  { href: "/admin/saat-teduh", label: "Saat Teduh", Icon: BookOpen },
];

export default function AdminNav() {
  const pathname = usePathname().replace(/\/$/, "") || "/";

  return (
    <nav className="space-y-1.5">
      {LINKS.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
              active
                ? "bg-white/15 text-on-primary"
                : "text-on-primary-container hover:text-on-primary hover:bg-white/10"
            }`}
          >
            <Icon className="w-4 h-4 text-secondary-fixed" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
