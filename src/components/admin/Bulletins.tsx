"use client";

import { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  createBulletinAction,
  deleteBulletinAction,
  updateBulletinAction,
} from "@/actions/bulletin.actions";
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
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const sorted = useMemo(
    () => [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [items]
  );

  async function handleSave(
    payload: BulletinFormPayload,
    editingId: string | null
  ): Promise<boolean> {
    setErrorMsg("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("title", payload.title);
      formData.set("publishedAt", payload.publishedAt);
      if (payload.summary) {
        formData.set("summary", payload.summary);
      }
      if (payload.file) {
        formData.set("file", payload.file);
      }

      const res = editingId
        ? await updateBulletinAction(editingId, formData)
        : await createBulletinAction(formData);

      if (!res.ok) {
        setErrorMsg(res.error.message);
        return false;
      }

      if (editingId) {
        setItems((prev) => prev.map((item) => (item.id === editingId ? res.data : item)));
        setEditingItem(null);
      } else {
        setItems((prev) => [res.data, ...prev]);
      }
      return true;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setErrorMsg("");
    const res = await deleteBulletinAction(deleteTarget.id);
    if (!res.ok) {
      setErrorMsg(res.error.message);
      setDeleteTarget(null);
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    if (editingItem?.id === deleteTarget.id) setEditingItem(null);
    setDeleteTarget(null);
  }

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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4">
          <BulletinUploadForm
            key={editingItem ? editingItem.id : "new"}
            editingItem={editingItem}
            submitting={submitting}
            onCancelEdit={() => setEditingItem(null)}
            onFileSelected={() => setErrorMsg("")}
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
    </div>
  );
}
