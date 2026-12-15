"use client";

import { Plus, RefreshCw } from "lucide-react";
import type { EventStatus } from "@/types";

interface EventCounts {
  total: number;
  published: number;
  draft: number;
  archived: number;
}

interface EventStatusTabsProps {
  counts: EventCounts;
  statusFilter: "ALL" | EventStatus;
  onStatusChange: (status: "ALL" | EventStatus) => void;
  isRefreshing: boolean;
  onRefresh: () => void;
  onCreate: () => void;
}

export default function EventStatusTabs({
  counts,
  statusFilter,
  onStatusChange,
  isRefreshing,
  onRefresh,
  onCreate,
}: EventStatusTabsProps) {
  const tabs = [
    { key: "ALL" as const, label: `Semua (${counts.total})` },
    { key: "PUBLISHED" as const, label: `Dipublikasikan (${counts.published})` },
    { key: "DRAFT" as const, label: `Draf (${counts.draft})` },
    { key: "ARCHIVED" as const, label: `Diarsipkan (${counts.archived})` },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStatusChange(tab.key)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                active
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-lowest border border-outline-variant/50 text-secondary hover:bg-surface-container"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 bg-surface-container-lowest text-xs font-semibold text-secondary hover:bg-surface-container disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>Muat Ulang</span>
        </button>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Acara</span>
        </button>
      </div>
    </div>
  );
}
