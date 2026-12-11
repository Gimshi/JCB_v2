"use client";

import { useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import type { WorshipSchedule } from "@/types";
import { formatIndonesianDate } from "@/utils/date";

const EMPTY = { date: "", time: "", location: "", speaker: "" };

export default function WorshipSchedules({ initial }: { initial: WorshipSchedule[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);

  const valid = form.date && form.time && form.location.trim() && form.speaker.trim();
  const sorted = [...items].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    if (editingId) {
      setItems((prev) => prev.map((i) => (i.id === editingId ? { ...i, ...form } : i)));
    } else {
      setItems((prev) => [...prev, { id: `ws-${Date.now()}`, ...form }]);
    }
    setForm(EMPTY);
    setEditingId(null);
  }

  function edit(i: WorshipSchedule) {
    setEditingId(i.id);
    setForm({ date: i.date, time: i.time, location: i.location, speaker: i.speaker });
  }

  const input = "w-full rounded-xl border border-outline-variant/50 p-3 text-sm bg-surface-container-lowest";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form
        onSubmit={submit}
        className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm space-y-4 h-fit"
      >
        <h2 className="font-serif text-xl text-primary">{editingId ? "Ubah Jadwal" : "Tambah Jadwal"}</h2>
        <label className="block space-y-1 text-xs font-semibold text-secondary">
          Tanggal
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-secondary">
          Jam
          <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className={input} />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-secondary">
          Tempat
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={input} />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-secondary">
          Pembicara
          <input value={form.speaker} onChange={(e) => setForm({ ...form, speaker: e.target.value })} className={input} />
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!valid}
            className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider disabled:opacity-40"
          >
            <Plus className="w-4 h-4" /> {editingId ? "Simpan" : "Tambah"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY);
              }}
              className="px-4 rounded-xl border border-outline-variant text-xs font-semibold text-secondary"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm divide-y divide-outline-variant/20">
        {sorted.length === 0 && <p className="p-8 text-center text-xs text-secondary">Belum ada jadwal.</p>}
        {sorted.map((i) => (
          <div key={i.id} className="p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-serif text-lg text-primary">
                {formatIndonesianDate(i.date)} &middot; {i.time} WIB
              </p>
              <p className="text-xs text-secondary mt-0.5">
                {i.location} &middot; Pembicara: {i.speaker}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={() => edit(i)} aria-label="Ubah" className="p-2 rounded-lg border border-outline-variant/50 hover:bg-surface-container">
                <Pencil className="w-4 h-4 text-secondary" />
              </button>
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== i.id))}
                aria-label="Hapus"
                className="p-2 rounded-lg border border-outline-variant/50 hover:bg-surface-container"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
