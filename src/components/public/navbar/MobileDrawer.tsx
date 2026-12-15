"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Church, CreditCard, MapPin, Shield, X } from "lucide-react";
import { PRIMARY_NAV_ITEMS, isNavActive } from "./navItems";

interface MobileDrawerProps {
  open: boolean;
  pathname: string;
  onClose: () => void;
  onLocateChurch: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export default function MobileDrawer({
  open,
  pathname,
  onClose,
  onLocateChurch,
}: MobileDrawerProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-label="Menu navigasi mobile"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xs bg-primary text-on-primary h-full flex flex-col justify-between shadow-2xl border-l border-white/10">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 h-20 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center border border-white/15">
              <Church className="w-4 h-4 text-secondary-fixed" />
            </div>
            <div>
              <p className="font-serif text-base font-medium leading-tight">JCB Permata</p>
              <p className="text-[10px] uppercase tracking-widest text-on-primary-container">
                Menu Navigasi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-on-primary hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grouped Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-on-primary-container">
              Halaman Utama
            </p>
            <nav aria-label="Menu utama mobile" className="space-y-1">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const active = isNavActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between px-3.5 py-3 min-h-[44px] rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
                      active
                        ? "bg-white/15 text-on-primary"
                        : "text-on-primary-container hover:text-on-primary hover:bg-white/8"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed" />}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 pt-4 border-t border-white/10">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-on-primary-container">
              Layanan &amp; Akses Cepat
            </p>
            <Link
              href="/kartu-jemaat"
              onClick={onClose}
              className="flex items-center gap-3 px-3.5 py-3 min-h-[44px] rounded-xl bg-surface text-primary text-xs font-semibold uppercase tracking-wider"
            >
              <CreditCard className="w-4 h-4" />
              <span>Kartu Jemaat</span>
            </Link>
            <a
              href="#temui-kami"
              onClick={(e) => {
                onClose();
                onLocateChurch(e);
              }}
              className="flex items-center gap-3 px-3.5 py-3 min-h-[44px] rounded-xl border border-white/20 text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-white/10"
            >
              <MapPin className="w-4 h-4 text-secondary-fixed" />
              <span>Temukan Gereja</span>
            </a>
            <Link
              href="/admin"
              onClick={onClose}
              className="flex items-center gap-3 px-3.5 py-3 min-h-[44px] rounded-xl border border-white/15 text-on-primary-container text-xs font-semibold uppercase tracking-wider hover:text-on-primary hover:bg-white/10"
            >
              <Shield className="w-4 h-4 text-secondary-fixed" />
              <span>Portal Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
