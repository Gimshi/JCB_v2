"use client";

import { BookOpen, Calendar, Download, FileText } from "lucide-react";
import EmptyState from "@/components/ui/atoms/EmptyState";
import { formatFileSize, triggerBulletinDownload } from "@/components/shared/PdfReaderModal";
import type { Bulletin } from "@/types";
import { formatShortDate } from "@/utils/date";

interface WartaArchiveListProps {
  bulletins: Bulletin[];
  searchQuery: string;
  onResetSearch: () => void;
  onRead: (bulletin: Bulletin) => void;
}

export default function WartaArchiveList({
  bulletins,
  searchQuery,
  onResetSearch,
  onRead,
}: WartaArchiveListProps) {
  if (bulletins.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="w-5 h-5" />}
        title={searchQuery ? "Arsip warta tidak ditemukan" : "Belum ada arsip warta"}
        description={
          searchQuery
            ? `Tidak ditemukan warta dengan kata kunci "${searchQuery}". Coba kata kunci lain.`
            : "Arsip edisi minggu sebelumnya akan tampil di sini setelah warta baru diterbitkan."
        }
        action={
          searchQuery ? (
            <button
              type="button"
              onClick={onResetSearch}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-primary hover:bg-surface-container"
            >
              Reset Pencarian
            </button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {bulletins.map((item) => (
        <article
          key={item.id}
          className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-5 flex flex-col justify-between gap-4 hover:border-secondary/50 transition-colors"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formatShortDate(item.publishedAt)}
              </span>
              <span className="font-mono text-xs">{formatFileSize(item.fileSizeKb)}</span>
            </div>

            <h3 className="font-serif text-xl text-primary leading-snug">{item.title}</h3>

            {item.summary && (
              <p className="text-xs text-secondary leading-relaxed line-clamp-2">{item.summary}</p>
            )}
          </div>

          <div className="pt-3 border-t border-outline-variant/25 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onRead(item)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Baca PDF</span>
            </button>
            <button
              type="button"
              onClick={() => triggerBulletinDownload(item)}
              aria-label={`Unduh ${item.title}`}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-primary hover:bg-surface-container transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Unduh</span>
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
