"use client";

import Link from "next/link";
import { PRIMARY_NAV_ITEMS, isNavActive } from "./navItems";

export default function DesktopNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
      {PRIMARY_NAV_ITEMS.map((item) => {
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed ${
              active
                ? "bg-white/15 text-on-primary"
                : "text-on-primary-container hover:text-on-primary hover:bg-white/8"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
