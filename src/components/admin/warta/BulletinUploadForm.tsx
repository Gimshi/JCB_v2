"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Upload, X } from "lucide-react";
import type { Bulletin } from "@/types";
import { formatFileSize } from "@/components/shared/PdfReaderModal";

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface BulletinFormPayload {
  title: string;
  publishedAt: string;
  summary: string;
  file: File | null;
  fileName: string;
  fileSizeKb: number;
  fileUrl?: string;
}

interface BulletinUploadFormProps {
  editingItem: Bulletin | null;
  submitting?: boolean;
  onCancelEdit: () => void;
  /** Dipanggil saat pengguna memilih berkas baru, agar banner error lama dari server dibersihkan. */
  onFileSelected?: () => void;
  onSave: (payload: BulletinFormPayload, editingId: string | null) => Promise<boolean | void> | boolean | void;
}

export default function BulletinUploadForm({
  editingItem,
  submitting = false,
  onCancelEdit,
  onFileSelected,
  onSave,
}: BulletinUploadFormProps) {
  const [title, setTitle] = useState(editingItem?.title ?? "");
  const [publishedAt, setPublishedAt] = useState(editingItem?.publishedAt ?? "");
  const [summary, setSummary] = useState(editingItem?.summary ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");

  /** Mengembalikan true jika berkas diterima; false jika ditolak (pesan tampil di bawah area pilih berkas). */
  function handleFileChange(file: File | null): boolean {
    setFileError("");
    onFileSelected?.();
    if (!file) {
      setSelectedFile(null);
      return true;
    }
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setSelectedFile(null);
      setFileError("Format tidak didukung. Hanya berkas PDF (.pdf) yang diperbolehkan.");
      return false;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setSelectedFile(null);
      setFileError(
        `Ukuran berkas ${formatFileSize(Math.round(file.size / 1024))} melebihi batas maksimum 10 MB. Kecilkan ukuran PDF lalu pilih lagi.`
      );
      return false;
    }
    setSelectedFile(file);
    return true;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    if (title.trim().length < 1) {
      setFormError("Judul warta wajib diisi.");
      return;
    }
    if (!publishedAt) {
      setFormError("Tanggal terbit wajib diisi.");
      return;
    }
    if (!editingItem && !selectedFile) {
      setFileError("Silakan pilih berkas PDF terlebih dahulu.");
      return;
    }

    const fileUrl = editingItem?.fileUrl;
    const fileName = selectedFile ? selectedFile.name : editingItem?.fileName || "warta.pdf";
    const fileSizeKb = selectedFile
      ? Math.max(1, Math.round(selectedFile.size / 1024))
      : editingItem?.fileSizeKb || 0;

    const ok = await onSave(
      {
        title: title.trim(),
        publishedAt,
        summary: summary.trim(),
        file: selectedFile,
        fileName,
        fileSizeKb,
        fileUrl,
      },
      editingItem?.id ?? null
    );

    if (ok !== false && !editingItem) {
      setTitle("");
      setPublishedAt("");
      setSummary("");
      setSelectedFile(null);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <form
      onSubmit={handleSubmit}
      encType="multipart/form-data"
      className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/40 space-y-4 h-fit"
      noValidate
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-secondary">
            {editingItem ? "Mode Ubah Warta" : "Unggah Edisi Baru"}
          </span>
          <h2 className="font-serif text-xl text-primary mt-0.5">
            {editingItem ? "Ubah Warta PDF" : "Upload Warta PDF"}
          </h2>
        </div>
        {editingItem && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Batal ubah warta"
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <label className="block space-y-1 text-xs font-semibold text-secondary">
        Judul Warta *
        <input
          type="text"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Warta Jemaat Minggu III Desember 2026"
          className={inputClass}
        />
      </label>

      <label className="block space-y-1 text-xs font-semibold text-secondary">
        Tanggal Terbit *
        <input
          type="date"
          name="publishedAt"
          value={publishedAt}
          onChange={(e) => setPublishedAt(e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="block space-y-1 text-xs font-semibold text-secondary">
        Ringkasan Singkat (Opsional)
        <textarea
          name="summary"
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Topik utama atau pengumuman penting minggu ini..."
          className={inputClass}
        />
      </label>

      {/* PDF Dropzone */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-secondary">
          Berkas PDF {editingItem ? "(Opsional jika ganti file)" : "*"}
        </span>
        <label
          className={`block rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
            fileError
              ? "border-red-300 bg-red-50/50"
              : selectedFile
                ? "border-emerald-300 bg-emerald-50/40"
                : "border-outline-variant/70 bg-surface-container-low/60 hover:bg-surface-container"
          }`}
        >
          <input
            key={selectedFile ? selectedFile.name : editingItem?.id || "empty"}
            type="file"
            name="file"
            accept="application/pdf,.pdf"
            onChange={(e) => {
              const input = e.target;
              const accepted = handleFileChange(input.files?.[0] ?? null);
              // Kosongkan pilihan yang ditolak agar berkas yang sama bisa dipilih ulang setelah diperbaiki.
              if (!accepted) input.value = "";
            }}
            className="sr-only"
          />

          {selectedFile ? (
            <div className="space-y-1.5">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 mx-auto" />
              <p className="text-xs font-semibold text-primary break-all">{selectedFile.name}</p>
              <p className="text-xs text-secondary">
                {formatFileSize(Math.max(1, Math.round(selectedFile.size / 1024)))} • Klik untuk
                mengganti berkas
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Upload className="w-6 h-6 text-secondary mx-auto" />
              <p className="text-xs font-semibold text-primary">
                Klik untuk memilih berkas PDF warta
              </p>
              <p className="text-xs text-secondary">Format: PDF (.pdf) • Maksimum: 10 MB</p>
            </div>
          )}
        </label>

        {editingItem && !selectedFile && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container text-xs text-secondary">
            <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate">
              Berkas saat ini: {editingItem.fileName} ({formatFileSize(editingItem.fileSizeKb)})
            </span>
          </div>
        )}

        {fileError && (
          <p className="text-xs text-red-700 flex items-center gap-1.5 pt-0.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{fileError}</span>
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider disabled:opacity-50 hover:bg-primary-container transition-colors"
        >
          <Upload className="w-4 h-4" />
          <span>
            {submitting
              ? "Menyimpan..."
              : editingItem
                ? "Simpan Perubahan"
                : "Upload Warta"}
          </span>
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
