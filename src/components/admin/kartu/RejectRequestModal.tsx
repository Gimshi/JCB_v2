"use client";

import { useState } from "react";
import Modal from "@/components/ui/atoms/Modal";
import type { MemberCardRequest } from "@/types";

interface RejectRequestModalProps {
  request: MemberCardRequest | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export default function RejectRequestModal({
  request,
  onClose,
  onConfirm,
}: RejectRequestModalProps) {
  const [reason, setReason] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason.trim()) return;
    onConfirm(reason.trim());
    setReason("");
  }

  return (
    <Modal
      open={Boolean(request)}
      onClose={() => {
        setReason("");
        onClose();
      }}
      eyebrow="Penolakan Pengajuan"
      title={request ? `Tolak ${request.fullName}` : "Tolak Pengajuan"}
      titleId="reject-request-title"
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-1.5 text-xs font-semibold text-secondary">
          Alasan Penolakan *
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Jelaskan alasan penolakan (contoh: nomor WA tidak aktif atau data duplikat)"
            rows={3}
            className="w-full rounded-xl border border-outline-variant/60 p-3 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setReason("");
              onClose();
            }}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!reason.trim()}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-red-700 text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-40 hover:bg-red-800"
          >
            Tolak Pengajuan
          </button>
        </div>
      </form>
    </Modal>
  );
}
