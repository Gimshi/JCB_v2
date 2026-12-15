"use client";

import { Receipt } from "lucide-react";
import AdminModal from "@/components/ui/atoms/AdminModal";
import type { FinancialTransaction } from "@/types";
import { formatRupiah } from "@/utils/currency";

interface ProofPreviewModalProps {
  transaction: FinancialTransaction | null;
  onClose: () => void;
}

export default function ProofPreviewModal({ transaction, onClose }: ProofPreviewModalProps) {
  return (
    <AdminModal
      open={Boolean(transaction)}
      onClose={onClose}
      eyebrow="Bukti Transaksi"
      title={transaction?.proofName || "Lampiran Nota"}
      titleId="proof-modal-title"
      maxWidthClass="max-w-lg"
    >
      {transaction && (
        <div className="space-y-4">
          <div className="rounded-xl border border-outline-variant/40 bg-surface-container-low p-4 space-y-2 text-xs">
            <p>
              <span className="text-secondary">Keterangan:</span>{" "}
              <strong className="text-on-surface">{transaction.description}</strong>
            </p>
            <p>
              <span className="text-secondary">Nominal:</span>{" "}
              <strong className="text-on-surface">{formatRupiah(transaction.amount)}</strong>
            </p>
            <p>
              <span className="text-secondary">Dicatat oleh:</span>{" "}
              <strong className="text-on-surface">{transaction.createdBy}</strong>
            </p>
          </div>

          {transaction.proofUrl ? (
            <img
              src={transaction.proofUrl}
              alt={`Bukti ${transaction.proofName || "transaksi"}`}
              className="w-full max-h-80 object-contain rounded-xl border border-outline-variant/40 bg-surface"
            />
          ) : (
            <div className="rounded-xl border border-dashed border-outline-variant p-8 text-center text-xs text-secondary space-y-2">
              <Receipt className="w-8 h-8 text-outline mx-auto" />
              <p>
                Berkas contoh: <strong>{transaction.proofName}</strong>. Pada tahap integrasi
                storage, pratinjau gambar/PDF asli akan ditampilkan di sini.
              </p>
            </div>
          )}
        </div>
      )}
    </AdminModal>
  );
}
