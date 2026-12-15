"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Church, CreditCard, Menu, Shield } from "lucide-react";
import DesktopNavLinks from "./navbar/DesktopNavLinks";
import MobileDrawer from "./navbar/MobileDrawer";
import { isNavActive } from "./navbar/navItems";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLocateChurch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById("temui-kami") || document.getElementById("lokasi");
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.pushState(null, "", "#temui-kami");
    } else {
      e.preventDefault();
      router.push("/#temui-kami");
    }
  };

  const kartuActive = isNavActive(pathname, "/kartu-jemaat");

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-primary/95 backdrop-blur-md border-b border-white/10">
        <div className="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-secondary-fixed/30">
              <Church className="w-5 h-5 text-secondary-fixed" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl tracking-wide text-on-primary font-medium leading-tight">
                JCB PERMATA
              </span>
              <span className="text-[10px] tracking-[0.18em] text-on-primary-container uppercase font-semibold">
                Gereja Kasih Anugerah
              </span>
            </div>
          </Link>

          {/* Primary Navigation */}
          <DesktopNavLinks pathname={pathname} />

          {/* Unified Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/kartu-jemaat"
              className={`hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed ${
                kartuActive
                  ? "bg-secondary-fixed text-primary"
                  : "bg-surface text-primary hover:bg-surface-container-lowest"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Kartu Jemaat</span>
            </Link>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold uppercase tracking-wider text-on-primary hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed"
              title="Portal Pengurus / Admin"
            >
              <Shield className="w-3.5 h-3.5 text-secondary-fixed" />
              <span>Admin</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
              className="lg:hidden w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-on-primary hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        pathname={pathname}
        onClose={() => setDrawerOpen(false)}
        onLocateChurch={handleLocateChurch}
      />
    </>
  );
}
