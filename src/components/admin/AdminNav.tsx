"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard, CalendarDays, FileText, BookOpen, HandHeart } from "lucide-react";
import type { Role } from "@prisma/client";
import { canAccessPath } from "@/lib/access";

const MENU_GROUPS = [
  {
    title: "Utama",
    items: [{ href: "/admin", label: "Ringkasan", Icon: LayoutDashboard }],
  },
  {
    title: "Layanan & Konten",
    items: [
      { href: "/admin/kartu-jemaat", label: "Kartu Jemaat", Icon: CreditCard },
      { href: "/admin/jadwal-ibadah", label: "Jadwal Ibadah", Icon: CalendarDays },
      { href: "/admin/warta", label: "Warta Jemaat", Icon: FileText },
      { href: "/admin/saat-teduh", label: "Saat Teduh", Icon: BookOpen },
      { href: "/admin/pelayanan", label: "Pendaftar Pelayanan", Icon: HandHeart },
    ],
  },
];

export default function AdminNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname().replace(/\/$/, "") || "/";

  return (
    <nav aria-label="Menu admin" className="space-y-6">
      {MENU_GROUPS.map((group) => ({ ...group, items: group.items.filter((i) => canAccessPath(role, i.href)) }))
        .filter((group) => group.items.length > 0)
        .map((group) => (
        <div key={group.title} className="space-y-1.5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-on-primary-container">
            {group.title}
          </p>
          <div className="space-y-1">
            {group.items.map(({ href, label, Icon }) => {
              const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed ${
                    active
                      ? "bg-white/15 text-on-primary"
                      : "text-on-primary-container hover:text-on-primary hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4 text-secondary-fixed shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
