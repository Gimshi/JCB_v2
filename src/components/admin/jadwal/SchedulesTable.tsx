"use client";

import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import Badge from "@/components/ui/atoms/Badge";
import EmptyState from "@/components/ui/atoms/EmptyState";
import { categoryBadgeVariant } from "@/lib/worshipCategoryStyle";
import type { WorshipCategory, WorshipSchedule } from "@/types";
import { formatIndonesianDate } from "@/utils/date";
import { WORSHIP_CATEGORIES } from "./ScheduleFormCard";

interface SchedulesTableProps {
  schedules: WorshipSchedule[];
  selectedCategory: "ALL" | WorshipCategory;
  editingId: string | null;
  onCategoryChange: (cat: "ALL" | WorshipCategory) => void;
  onEdit: (item: WorshipSchedule) => void;
  onDelete: (item: WorshipSchedule) => void;
}

export default function SchedulesTable({
  schedules,
  selectedCategory,
  editingId,
  onCategoryChange,
  onEdit,
  onDelete,
}: SchedulesTableProps) {
  return (
    <div className="space-y-4">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", ...WORSHIP_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-lowest border border-outline-variant/50 text-secondary hover:bg-surface-container"
              }`}
            >
              {cat === "ALL" ? "Semua Kategori" : cat}
            </button>
          );
        })}
      </div>

      {schedules.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="w-5 h-5" />}
          title="Belum ada jadwal ibadah"
          description="Tambahkan jadwal baru melalui formulir di samping atau ubah filter kategori."
        />
      ) : (
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/30 bg-surface-container-low/60 text-xs font-bold uppercase tracking-wider text-secondary">
                  <th className="py-3 px-3">Sesi &amp; Kategori</th>
                  <th className="py-3 px-3">Tanggal &amp; Jam</th>
                  <th className="py-3 px-3">Lokasi</th>
                  <th className="py-3 px-3">Pembicara</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/25 text-sm">
                {schedules.map((item) => {
                  const isEditing = editingId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isEditing ? "bg-secondary-container/40" : "hover:bg-surface-container-low/40"
                      }`}
                    >
                      <td className="py-3.5 px-3 space-y-1">
                        <Badge variant={categoryBadgeVariant(item.category)}>{item.category || "Ibadah Raya"}</Badge>
                        <p className="font-serif text-base text-primary leading-snug">
                          {item.title || "Ibadah Mingguan"}
                        </p>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="text-xs font-medium text-on-surface">
                          {formatIndonesianDate(item.date)}
                        </p>
                        <p className="text-xs text-secondary mt-0.5">{item.time} WIB</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-on-surface">
                        {item.location}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-secondary">
                        {item.speaker}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            aria-label={`Ubah ${item.title || "jadwal"}`}
                            className="p-2 rounded-lg border border-outline-variant/50 hover:bg-surface-container text-secondary"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item)}
                            aria-label={`Hapus ${item.title || "jadwal"}`}
                            className="p-2 rounded-lg border border-outline-variant/50 hover:bg-red-50 text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
