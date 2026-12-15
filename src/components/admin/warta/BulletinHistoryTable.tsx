"use client";

import { Eye, FileText, Pencil, Trash2 } from "lucide-react";
import EmptyState from "@/components/ui/atoms/EmptyState";
import { formatFileSize } from "@/components/shared/PdfReaderModal";
import type { Bulletin } from "@/types";
import { formatShortDate } from "@/utils/date";

interface BulletinHistoryTableProps {
  bulletins: Bulletin[];
  editingId: string | null;
  onPreview: (bulletin: Bulletin) => void;
  onEdit: (bulletin: Bulletin) => void;
  onDelete: (bulletin: Bulletin) => void;
}

export default function BulletinHistoryTable({
  bulletins,
  editingId,
  onPreview,
  onEdit,
  onDelete,
}: BulletinHistoryTableProps) {
  if (bulletins.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="w-5 h-5" />}
        title="Belum ada riwayat warta"
        description="Unggah berkas PDF warta pertama melalui formulir di samping untuk ditampilkan ke jemaat."
      />
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 overflow-hidden">
      <div className="px-5 py-4 border-b border-outline-variant/30 flex items-center justify-between">
        <h2 className="font-serif text-xl text-primary">Riwayat Warta Terunggah</h2>
        <span className="text-xs font-medium text-secondary">{bulletins.length} berkas</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant/30 bg-surface-container-low/60 text-[11px] font-bold uppercase tracking-wider text-secondary">
              <th className="py-3.5 px-5">Judul Warta</th>
              <th className="py-3.5 px-4">Tanggal Terbit</th>
              <th className="py-3.5 px-4">Berkas PDF</th>
              <th className="py-3.5 px-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/25 text-sm">
            {bulletins.map((b) => {
              const isEditing = editingId === b.id;
              return (
                <tr
                  key={b.id}
                  className={`transition-colors ${
                    isEditing ? "bg-secondary-container/40" : "hover:bg-surface-container-low/40"
                  }`}
                >
                  <td className="py-4 px-5 min-w-[220px]">
                    <p className="font-serif text-base text-primary leading-snug">{b.title}</p>
                    {b.summary && (
                      <p className="text-xs text-secondary line-clamp-1 mt-0.5">{b.summary}</p>
                    )}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap text-xs text-on-surface">
                    {formatShortDate(b.publishedAt)}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-xs">
                      <FileText className="w-4 h-4 text-secondary shrink-0" />
                      <div>
                        <p className="font-medium text-on-surface max-w-[160px] truncate">
                          {b.fileName}
                        </p>
                        <p className="text-[11px] text-secondary">{formatFileSize(b.fileSizeKb)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPreview(b)}
                        aria-label={`Baca ${b.title}`}
                        title="Baca PDF"
                        className="p-2.5 rounded-lg border border-outline-variant/50 hover:bg-surface-container text-primary"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(b)}
                        aria-label={`Ubah ${b.title}`}
                        title="Edit"
                        className="p-2.5 rounded-lg border border-outline-variant/50 hover:bg-surface-container text-secondary"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(b)}
                        aria-label={`Hapus ${b.title}`}
                        title="Hapus"
                        className="p-2.5 rounded-lg border border-outline-variant/50 hover:bg-red-50 text-red-700"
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
  );
}
