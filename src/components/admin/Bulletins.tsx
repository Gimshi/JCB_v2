"use client";

import { useState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";
import type { Bulletin } from "@/types";
import { formatShortDate } from "@/utils/date";

const MAX_KB = 10 * 1024;

export default function Bulletins({ initial }: { initial: Bulletin[] }) {
  const [items, setItems] = useState(initial);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  function pick(f: File | null) {
    setError("");
    if (!f) return setFile(null);
    if (f.type !== "application/pdf") {
      setFile(null);
      return setError("File harus berformat PDF.");
    }
    if (f.size / 1024 > MAX_KB) {
      setFile(null);
      return setError("Ukuran maksimum 10 MB.");
    }
    setFile(f);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim() || !date) return;
    setItems((prev) => [
      { id: `bl-${Date.now()}`, title: title.trim(), publishedAt: date, fileName: file.name, fileSizeKb: Math.round(file.size / 1024) },
      ...prev,
    ]);
    setTitle("");
    setDate("");
    setFile(null);
  }

  const input = "w-full rounded-xl border border-outline-variant/50 p-3 text-sm bg-surface-container-lowest";
  const sorted = [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={submit} className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm space-y-4 h-fit">
        <h2 className="font-serif text-xl text-primary">Upload Warta</h2>
        <label className="block space-y-1 text-xs font-semibold text-secondary">
          Judul
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-secondary">
          Tanggal terbit
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-secondary">
          File PDF (maks. 10 MB)
          <input
            key={file ? file.name : "empty"}
            type="file"
            accept="application/pdf"
            onChange={(e) => pick(e.target.files?.[0] ?? null)}
            className={input}
          />
        </label>
        {error && <p className="text-xs text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={!file || !title.trim() || !date}
          className="w-full inline-flex items-center justify-center gap-1 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider disabled:opacity-40"
        >
          <Upload className="w-4 h-4" /> Upload
        </button>
        <p className="text-[11px] text-secondary">Mockup: file tidak benar-benar tersimpan, hanya nama dan ukurannya.</p>
      </form>

      <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm divide-y divide-outline-variant/20">
        {sorted.length === 0 && <p className="p-8 text-center text-xs text-secondary">Belum ada warta.</p>}
        {sorted.map((b) => (
          <div key={b.id} className="p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-serif text-lg text-primary">{b.title}</p>
                <p className="text-xs text-secondary">
                  {formatShortDate(b.publishedAt)} &middot; {b.fileName} &middot; {b.fileSizeKb} KB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== b.id))}
              aria-label="Hapus"
              className="p-2 rounded-lg border border-outline-variant/50 hover:bg-surface-container"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
