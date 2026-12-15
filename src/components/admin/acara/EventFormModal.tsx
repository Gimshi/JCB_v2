"use client";

import { useState } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import AdminModal from "@/components/ui/atoms/AdminModal";
import type { ChurchEvent, EventStatus } from "@/types";
import { EVENT_CATEGORIES, toDatetimeLocal } from "./constants";

export interface EventFormValues {
  title: string;
  description: string;
  dateStart: string;
  dateEnd: string;
  location: string;
  campus: string;
  category: string;
  bannerUrl: string;
  status: EventStatus;
  featured: boolean;
}

interface EventFormModalProps {
  open: boolean;
  editingEvent: ChurchEvent | null;
  onClose: () => void;
  onSave: (values: EventFormValues) => void;
}

function buildInitialValues(evt: ChurchEvent | null): EventFormValues {
  if (evt) {
    return {
      title: evt.title,
      description: evt.description || "",
      dateStart: toDatetimeLocal(evt.dateStart),
      dateEnd: toDatetimeLocal(evt.dateEnd),
      location: evt.location,
      campus: evt.campus || "",
      category: evt.category || "Ibadah Raya",
      bannerUrl: evt.bannerUrl || "",
      status: evt.status,
      featured: Boolean(evt.featured),
    };
  }
  return {
    title: "",
    description: "",
    dateStart: toDatetimeLocal(new Date(Date.now() + 86400000 * 3)),
    dateEnd: "",
    location: "",
    campus: "Surabaya Main Campus",
    category: "Ibadah Raya",
    bannerUrl: "",
    status: "DRAFT",
    featured: false,
  };
}

export default function EventFormModal({
  open,
  editingEvent,
  onClose,
  onSave,
}: EventFormModalProps) {
  const [form, setForm] = useState<EventFormValues>(() => buildInitialValues(editingEvent));
  const [errors, setErrors] = useState<Partial<Record<keyof EventFormValues, string>>>({});

  function handlePosterUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        bannerUrl: "File poster harus berupa gambar (JPG, PNG, WebP).",
      }));
      return;
    }
    setForm((prev) => ({ ...prev, bannerUrl: URL.createObjectURL(file) }));
    setErrors((prev) => ({ ...prev, bannerUrl: undefined }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof EventFormValues, string>> = {};
    if (form.title.trim().length < 3) {
      nextErrors.title = "Judul acara minimal 3 karakter.";
    }
    if (!form.dateStart) {
      nextErrors.dateStart = "Tanggal dan jam mulai wajib diisi.";
    }
    if (form.dateEnd && form.dateStart && new Date(form.dateEnd) < new Date(form.dateStart)) {
      nextErrors.dateEnd = "Waktu selesai tidak boleh lebih awal dari waktu mulai.";
    }
    if (!form.location.trim()) {
      nextErrors.location = "Lokasi acara wajib diisi.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSave(form);
  }

  const inputClass =
    "w-full rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <AdminModal
      open={open}
      onClose={onClose}
      eyebrow="Manajemen Acara"
      title={editingEvent ? "Ubah Detail Acara" : "Buat Acara Baru"}
      titleId="event-modal-title"
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-secondary">
            Poster / Banner Acara
          </span>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border border-dashed border-outline-variant bg-surface-container-low/50">
            <div className="w-32 h-20 rounded-xl bg-surface-container border border-outline-variant/40 overflow-hidden shrink-0 flex items-center justify-center">
              {form.bannerUrl ? (
                <img
                  src={form.bannerUrl}
                  alt="Pratinjau poster acara"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-outline" />
              )}
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-primary cursor-pointer hover:bg-surface-container">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Pilih Gambar Poster</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePosterUpload}
                    className="sr-only"
                  />
                </label>
                {form.bannerUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, bannerUrl: "" }))}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Hapus Poster
                  </button>
                )}
              </div>
              <p className="text-[11px] text-secondary">
                Rekomendasi rasio 16:9 (JPG, PNG, WebP). Pratinjau tersimpan lokal di browser.
              </p>
              {errors.bannerUrl && <p className="text-xs text-red-700">{errors.bannerUrl}</p>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1 text-xs font-semibold text-secondary sm:col-span-2">
            Judul Acara *
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Contoh: Kebaktian Kebangunan Rohani Natal"
              className={inputClass}
            />
            {errors.title && <span className="text-red-700 font-normal">{errors.title}</span>}
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Kategori
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Status Publikasi
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
              className={inputClass}
            >
              <option value="DRAFT">Draf (Disembunyikan)</option>
              <option value="PUBLISHED">Dipublikasikan</option>
              <option value="ARCHIVED">Diarsipkan</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Waktu Mulai *
            <input
              type="datetime-local"
              value={form.dateStart}
              onChange={(e) => setForm({ ...form, dateStart: e.target.value })}
              className={inputClass}
            />
            {errors.dateStart && (
              <span className="text-red-700 font-normal">{errors.dateStart}</span>
            )}
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Waktu Selesai (Opsional)
            <input
              type="datetime-local"
              value={form.dateEnd}
              onChange={(e) => setForm({ ...form, dateEnd: e.target.value })}
              className={inputClass}
            />
            {errors.dateEnd && <span className="text-red-700 font-normal">{errors.dateEnd}</span>}
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Lokasi *
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Contoh: Grand Lotus Ballroom Lt. 4"
              className={inputClass}
            />
            {errors.location && (
              <span className="text-red-700 font-normal">{errors.location}</span>
            )}
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Kampus / Cabang
            <input
              type="text"
              value={form.campus}
              onChange={(e) => setForm({ ...form, campus: e.target.value })}
              placeholder="Contoh: Surabaya Main Campus"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary sm:col-span-2">
            Deskripsi Acara
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Tuliskan ringkasan kegiatan, pembicara, atau catatan khusus untuk jemaat..."
              className={inputClass}
            />
          </label>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-on-surface cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            className="w-4 h-4 rounded border-outline-variant accent-primary"
          />
          <span>Tampilkan sebagai acara unggulan di halaman depan</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-outline-variant/30">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container"
          >
            {editingEvent ? "Simpan Perubahan" : "Simpan Acara"}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
