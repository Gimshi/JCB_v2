"use client";

import AdminModal from "./AdminModal";

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  titleId?: string;
}

export default function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  titleId = "confirm-delete-title",
}: ConfirmDeleteModalProps) {
  return (
    <AdminModal
      open={open}
      onClose={onClose}
      title={title}
      titleId={titleId}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <p className="text-sm text-secondary">{description}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-red-700 text-white text-xs font-semibold uppercase tracking-wider hover:bg-red-800"
          >
            Hapus
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
