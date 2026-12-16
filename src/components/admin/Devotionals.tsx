"use client";

import { useState } from "react";
import { AlertCircle, Pencil, Trash2, Save } from "lucide-react";
import {
  createDevotionalAction,
  deleteDevotionalAction,
  updateDevotionalAction,
} from "@/actions/devotional.actions";
import type { Devotional, PublishStatus } from "@/types";
import { formatShortDate } from "@/utils/date";

const EMPTY = { title: "", date: "", verse: "", content: "", status: "DRAFT" as PublishStatus };

export default function Devotionals({ initial }: { initial: Devotional[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const valid = Boolean(form.title.trim() && form.date && form.content.trim());
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || saving) return;

    setErrorMsg("");
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        date: form.date,
        verse: form.verse.trim(),
        content: form.content.trim(),
        status: form.status,
      };
      const res = editingId
        ? await updateDevotionalAction(editingId, payload)
        : await createDevotionalAction(payload);

      if (!res.ok) {
        setErrorMsg(res.error.message);
        return;
      }

      if (editingId) {
        setItems((prev) => prev.map((i) => (i.id === editingId ? res.data : i)));
      } else {
        setItems((prev) => [res.data, ...prev]);
      }
      setForm(EMPTY);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    setErrorMsg("");
    const res = await deleteDevotionalAction(id);
    if (!res.ok) {
      setErrorMsg(res.error.message);
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY);
    }
  }

  function edit(i: Devotional) {
    setErrorMsg("");
    setEditingId(i.id);
    setForm({ title: i.title, date: i.date, verse: i.verse, content: i.content, status: i.status });
  }

  const input = "w-full rounded-xl border border-outline-variant/50 p-3 text-sm bg-surface-container-lowest";

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={submit} className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm space-y-4 h-fit">
          <h2 className="font-serif text-xl text-primary">{editingId ? "Ubah Renungan" : "Tulis Renungan"}</h2>
          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Judul
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={input} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs font-semibold text-secondary">
              Tanggal
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} />
            </label>
            <label className="block space-y-1 text-xs font-semibold text-secondary">
              Ayat
              <input value={form.verse} onChange={(e) => setForm({ ...form, verse: e.target.value })} placeholder="Markus 4:39" className={input} />
            </label>
          </div>
          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Isi renungan
            <textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className={input} />
          </label>
          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })} className={input}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!valid || saving}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider disabled:opacity-40"
            >
              <Save className="w-4 h-4" /> {saving ? "Menyimpan..." : "Simpan"}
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
          {sorted.length === 0 && <p className="p-8 text-center text-xs text-secondary">Belum ada renungan.</p>}
          {sorted.map((i) => (
            <div key={i.id} className="p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      i.status === "PUBLISHED" ? "bg-green-100 text-green-800" : "bg-secondary-fixed text-primary"
                    }`}
                  >
                    {i.status}
                  </span>
                  <span className="text-xs text-secondary">
                    {formatShortDate(i.date)}
                    {i.verse && ` · ${i.verse}`}
                  </span>
                </div>
                <p className="font-serif text-lg text-primary">{i.title}</p>
                <p className="text-xs text-secondary line-clamp-2">{i.content}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => edit(i)} aria-label="Ubah" className="p-2 rounded-lg border border-outline-variant/50 hover:bg-surface-container">
                  <Pencil className="w-4 h-4 text-secondary" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(i.id)}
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
    </div>
  );
}
