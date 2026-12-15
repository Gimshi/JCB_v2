"use client";

import { Calendar, Download, ExternalLink, FileText } from "lucide-react";
import Modal from "@/components/ui/atoms/Modal";
import type { Bulletin } from "@/types";
import { formatIndonesianDate } from "@/utils/date";

interface PdfReaderModalProps {
  bulletin: Bulletin | null;
  onClose: () => void;
}

export function formatFileSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(2)} MB`;
  return `${kb} KB`;
}

export function triggerBulletinDownload(bulletin: Bulletin) {
  if (bulletin.fileUrl) {
    const separator = bulletin.fileUrl.includes("?") ? "&" : "?";
    const link = document.createElement("a");
    link.href = `${bulletin.fileUrl}${separator}download=1`;
    link.download = bulletin.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  // Fallback mockup download for static preview without backend storage
  const content = `${bulletin.title}\nTanggal Terbit: ${bulletin.publishedAt}\n\n${
    bulletin.summary || "Pratinjau Warta Jemaat JCB Permata."
  }\n`;
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = bulletin.fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function PdfReaderModal({ bulletin, onClose }: PdfReaderModalProps) {
  return (
    <Modal
      open={Boolean(bulletin)}
      onClose={onClose}
      eyebrow="Penampil Warta PDF"
      title={bulletin?.title || "Warta Jemaat"}
      titleId="pdf-reader-title"
      maxWidthClass="max-w-4xl"
    >
      {bulletin && (
        <div className="space-y-4">
          {/* Reader Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40">
            <div className="flex flex-wrap items-center gap-3 text-xs text-secondary">
              <span className="inline-flex items-center gap-1.5 font-medium text-on-surface">
                <FileText className="w-4 h-4 text-primary" />
                {bulletin.fileName}
              </span>
              <span>({formatFileSize(bulletin.fileSizeKb)})</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatIndonesianDate(bulletin.publishedAt)}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {bulletin.fileUrl && (
                <a
                  href={bulletin.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-outline-variant/60 bg-surface-container-lowest text-xs font-semibold text-primary hover:bg-surface-container"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Tab Baru</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => triggerBulletinDownload(bulletin)}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh PDF</span>
              </button>
            </div>
          </div>

          {/* Embedded PDF Viewer */}
          {bulletin.fileUrl ? (
            <div className="w-full h-[65vh] rounded-xl overflow-hidden border border-outline-variant/40 bg-surface-container">
              <iframe
                src={bulletin.fileUrl}
                title={bulletin.title}
                className="w-full h-full"
              />
            </div>
          ) : (
            <div className="w-full min-h-[420px] rounded-xl border border-outline-variant/40 bg-surface-container p-4 sm:p-8 flex justify-center">
              <article className="w-full max-w-2xl bg-surface-container-lowest rounded-lg shadow-sm border border-outline-variant/30 p-6 sm:p-10 space-y-6">
                <div className="border-b border-outline-variant/40 pb-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-secondary">
                      JCB Permata • Warta Resmi
                    </p>
                    <h3 className="font-serif text-2xl text-primary mt-1">{bulletin.title}</h3>
                  </div>
                  <span className="text-xs font-medium text-secondary whitespace-nowrap">
                    {formatIndonesianDate(bulletin.publishedAt)}
                  </span>
                </div>

                <div className="space-y-3 text-sm text-on-surface leading-relaxed">
                  <p className="font-semibold text-primary">Ringkasan Edisi Minggu Ini</p>
                  <p className="text-secondary">
                    {bulletin.summary ||
                      "Berisi jadwal ibadah mingguan, agenda pelayanan komsel, serta pengumuman resmi gereja bagi seluruh jemaat."}
                  </p>
                </div>

                <div className="rounded-xl bg-surface-container-low p-4 border border-outline-variant/30 space-y-2 text-xs text-secondary">
                  <p className="font-semibold text-primary">Catatan Tampilan Pembaca PDF</p>
                  <p>
                    Halaman ini menampilkan pratinjau dokumen contoh. Saat berkas PDF asli diunggah
                    atau tersambung ke storage, dokumen PDF akan dirender langsung di dalam penampil
                    web ini.
                  </p>
                </div>
              </article>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
