"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LogOut, Menu, Shield, X } from "lucide-react";
import type { Role } from "@prisma/client";
import BrandLogo from "@/components/shared/BrandLogo";
import { logoutAction } from "@/actions/auth.actions";
import AdminNav from "./AdminNav";

export interface AdminUser {
  name: string;
  email: string;
  role: Role;
}

function SidebarBrand() {
  return (
    <div className="flex items-center gap-3">
      <BrandLogo size={40} />
      <div>
        <h2 className="font-serif text-lg font-medium text-on-primary leading-tight">
          JCB Portal
        </h2>
        <span className="text-[10px] tracking-widest text-on-primary-container uppercase font-semibold block">
          Internal Admin
        </span>
      </div>
    </div>
  );
}

function SidebarFooter({ user, onNavigate }: { user: AdminUser; onNavigate?: () => void }) {
  return (
    <div className="pt-5 border-t border-white/10 space-y-2.5">
      <div className="px-3 py-2 rounded-xl bg-white/5 text-xs text-on-primary-container space-y-1">
        <p className="font-semibold text-on-primary truncate">{user.name}</p>
        <p className="truncate">{user.email}</p>
        <p className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-secondary-fixed shrink-0" />
          <span>Role: {user.role}</span>
        </p>
      </div>
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl text-xs font-medium text-on-primary-container hover:text-on-primary hover:bg-white/10 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Lihat Website Publik</span>
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          className="w-full flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl text-xs font-medium text-on-primary-container hover:text-on-primary hover:bg-white/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </form>
    </div>
  );
}

export default function AdminShell({ children, user }: { children: React.ReactNode; user: AdminUser }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 h-16 bg-primary text-on-primary px-4 flex items-center justify-between border-b border-white/10">
        <SidebarBrand />
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Buka menu admin"
          aria-expanded={drawerOpen}
          className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center hover:bg-white/20"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi admin"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside className="w-72 max-w-[85vw] bg-primary text-on-primary p-5 flex flex-col justify-between h-full shadow-2xl">
            <div className="space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between">
                <SidebarBrand />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu admin"
                  className="w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <AdminNav role={user.role} onNavigate={() => setDrawerOpen(false)} />
            </div>
            <SidebarFooter user={user} onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 bg-primary text-on-primary p-6 flex-col justify-between shrink-0 sticky top-0 h-screen">
        <div className="space-y-8 overflow-y-auto">
          <SidebarBrand />
          <AdminNav role={user.role} />
        </div>
        <SidebarFooter user={user} />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 min-w-0">{children}</main>
    </div>
  );
}
