"use client";

import { BookOpen, Calendar, Download, FileText } from "lucide-react";
import Badge from "@/components/ui/atoms/Badge";
import { formatFileSize, triggerBulletinDownload } from "@/components/shared/PdfReaderModal";
import type { Bulletin } from "@/types";
import { formatIndonesianDate } from "@/utils/date";

interface WartaHighlightCardProps {
  bulletin: Bulletin;
  onRead: (bulletin: Bulletin) => void;
}

export default function WartaHighlightCard({ bulletin, onRead }: WartaHighlightCardProps) {
  return (
    <div className="bg-primary text-on-primary rounded-2xl p-6 sm:p-8 lg:p-10 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="sand">Warta Terbaru</Badge>
          <span className="inline-flex items-center gap-1.5 text-xs text-on-primary-container">
            <Calendar className="w-3.5 h-3.5 text-secondary-fixed" />
            {formatIndonesianDate(bulletin.publishedAt)}
          </span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal leading-tight">
          {bulletin.title}
        </h2>

        {bulletin.summary && (
          <p className="text-sm text-on-primary-container leading-relaxed max-w-2xl">
            {bulletin.summary}
          </p>
        )}

        <div className="flex items-center gap-2 text-xs text-on-primary-container pt-1">
          <FileText className="w-4 h-4 text-secondary-fixed" />
          <span>{bulletin.fileName}</span>
          <span>({formatFileSize(bulletin.fileSizeKb)})</span>
        </div>
      </div>

      <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
        <button
          type="button"
          onClick={() => onRead(bulletin)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-surface text-primary text-xs font-semibold uppercase tracking-wider hover:bg-surface-container-lowest transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed"
        >
          <BookOpen className="w-4 h-4" />
          <span>Baca Warta (PDF)</span>
        </button>

        <button
          type="button"
          onClick={() => triggerBulletinDownload(bulletin)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl border border-white/25 text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-fixed"
        >
          <Download className="w-4 h-4 text-secondary-fixed" />
          <span>Unduh PDF</span>
        </button>
      </div>
    </div>
  );
}
