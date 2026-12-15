"use client";

import { Search } from "lucide-react";
import type { MemberCardRequest, RequestStatus } from "@/types";

const TABS: { key: RequestStatus | "ALL"; label: string }[] = [
  { key: "PENDING", label: "Menunggu" },
  { key: "APPROVED", label: "Disetujui" },
  { key: "REJECTED", label: "Ditolak" },
  { key: "ALL", label: "Semua" },
];

interface MemberRequestsFilterBarProps {
  items: MemberCardRequest[];
  activeTab: RequestStatus | "ALL";
  search: string;
  onTabChange: (tab: RequestStatus | "ALL") => void;
  onSearchChange: (value: string) => void;
}

export default function MemberRequestsFilterBar({
  items,
  activeTab,
  search,
  onTabChange,
  onSearchChange,
}: MemberRequestsFilterBarProps) {
  return (
    <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const count =
            t.key === "ALL" ? items.length : items.filter((i) => i.status === t.key).length;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onTabChange(t.key)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                active
                  ? "bg-primary text-on-primary"
                  : "bg-surface text-secondary border border-outline-variant/50 hover:bg-surface-container"
              }`}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="relative w-full lg:w-72">
        <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari nama, nomor WA, atau kartu..."
          aria-label="Cari pendaftar kartu jemaat"
          className="w-full rounded-xl border border-outline-variant/60 pl-10 pr-4 py-2.5 text-sm bg-surface text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
      </div>
    </div>
  );
}
