"use client";

import { useMemo, useState } from "react";
import PdfReaderModal from "@/components/shared/PdfReaderModal";
import Modal from "@/components/ui/atoms/Modal";
import type { Bulletin } from "@/types";
import BulletinHistoryTable from "./warta/BulletinHistoryTable";
import BulletinUploadForm, { type BulletinFormPayload } from "./warta/BulletinUploadForm";

export default function Bulletins({ initial }: { initial: Bulletin[] }) {
  const [items, setItems] = useState<Bulletin[]>(initial);
  const [editingItem, setEditingItem] = useState<Bulletin | null>(null);
  const [previewItem, setPreviewItem] = useState<Bulletin | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Bulletin | null>(null);

  const sorted = useMemo(
    () => [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [items]
  );

  function handleSave(payload: BulletinFormPayload, editingId: string | null) {
    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: payload.title,
                publishedAt: payload.publishedAt,
                summary: payload.summary || undefined,
                fileName: payload.fileName,
                fileSizeKb: payload.fileSizeKb,
                fileUrl: payload.fileUrl,
              }
            : item
        )
      );
      setEditingItem(null);
      return;
    }

    const created: Bulletin = {
      id: `bl-${Date.now()}`,
      title: payload.title,
      publishedAt: payload.publishedAt,
      summary: payload.summary || undefined,
      fileName: payload.fileName,
      fileSizeKb: payload.fileSizeKb,
      fileUrl: payload.fileUrl,
    };
    setItems((prev) => [created, ...prev]);
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    if (editingItem?.id === deleteTarget.id) setEditingItem(null);
    setDeleteTarget(null);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4">
        <BulletinUploadForm
          key={editingItem ? editingItem.id : "new"}
          editingItem={editingItem}
          onCancelEdit={() => setEditingItem(null)}
          onSave={handleSave}
        />
      </div>

      <div className="lg:col-span-8">
        <BulletinHistoryTable
          bulletins={sorted}
          editingId={editingItem?.id ?? null}
          onPreview={setPreviewItem}
          onEdit={setEditingItem}
          onDelete={setDeleteTarget}
        />
      </div>

      <PdfReaderModal bulletin={previewItem} onClose={() => setPreviewItem(null)} />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Warta?"
        titleId="delete-bulletin-title"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-secondary">
            Warta <strong className="text-on-surface">{deleteTarget?.title}</strong> akan dihapus
            dari riwayat.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-red-700 text-white text-xs font-semibold uppercase tracking-wider hover:bg-red-800"
            >
              Hapus
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
