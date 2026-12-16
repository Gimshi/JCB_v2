"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { WorshipCategory, WorshipSchedule } from "@/types";

export const WORSHIP_CATEGORIES: WorshipCategory[] = [
  "Ibadah Raya",
  "Youth & Pemuda",
  "Anak & Keluarga",
  "Doa & Puasa",
];

export interface ScheduleFormValues {
  title: string;
  category: WorshipCategory;
  date: string;
  time: string;
  location: string;
  speaker: string;
}

interface ScheduleFormCardProps {
  editingItem: WorshipSchedule | null;
  onCancelEdit: () => void;
  onSave: (values: ScheduleFormValues, editingId: string | null) => void;
}

export default function ScheduleFormCard({
  editingItem,
  onCancelEdit,
  onSave,
}: ScheduleFormCardProps) {
  const [form, setForm] = useState<ScheduleFormValues>({
    title: editingItem?.title ?? "",
    category: editingItem?.category ?? "Ibadah Raya",
    date: editingItem?.date ?? "",
    time: editingItem?.time ?? "",
    location: editingItem?.location ?? "",
    speaker: editingItem?.speaker ?? "",
  });

  const valid = Boolean(
    form.title.trim() && form.date && form.time && form.location.trim() && form.speaker.trim()
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSave(
      {
        ...form,
        title: form.title.trim(),
        location: form.location.trim(),
        speaker: form.speaker.trim(),
      },
      editingItem?.id ?? null
    );
    if (!editingItem) {
      setForm({
        title: "",
        category: "Ibadah Raya",
        date: "",
        time: "",
        location: "",
        speaker: "",
      });
    }
  }

  const inputClass =
    "w-full min-w-0 rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/40 space-y-4 h-fit"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
            {editingItem ? "Mode Ubah Jadwal" : "Jadwal Baru"}
          </span>
          <h2 className="font-serif text-xl text-primary mt-0.5">
            {editingItem ? "Ubah Jadwal Ibadah" : "Tambah Jadwal Ibadah"}
          </h2>
        </div>
        {editingItem && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Batal ubah jadwal"
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <label className="block space-y-1 text-xs font-semibold text-secondary">
        Kategori *
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value as WorshipCategory })}
          className={inputClass}
        >
          {WORSHIP_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-xs font-semibold text-secondary">
        Nama Sesi / Ibadah *
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Contoh: Kebaktian Umum 1 (Pagi)"
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3">
        <label className="block min-w-0 space-y-1 text-xs font-semibold text-secondary">
          Tanggal *
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={inputClass}
          />
        </label>

        <label className="block min-w-0 space-y-1 text-xs font-semibold text-secondary">
          Jam (WIB) *
          <input
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            className={inputClass}
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs font-semibold text-secondary">
        Lokasi / Ruangan *
        <input
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          placeholder="Contoh: Aula Utama JCB Permata"
          className={inputClass}
        />
      </label>

      <label className="block space-y-1 text-xs font-semibold text-secondary">
        Pembicara *
        <input
          value={form.speaker}
          onChange={(e) => setForm({ ...form, speaker: e.target.value })}
          placeholder="Contoh: Pdt. Samuel Wijaya"
          className={inputClass}
        />
      </label>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={!valid}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider disabled:opacity-40 hover:bg-primary-container transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{editingItem ? "Simpan Perubahan" : "Tambah Jadwal"}</span>
        </button>
        {editingItem && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
