"use client";

import { Check, CreditCard, Eye, MessageCircle, X } from "lucide-react";
import Badge from "@/components/ui/atoms/Badge";
import EmptyState from "@/components/ui/atoms/EmptyState";
import { normalizeWhatsappNumber } from "@/components/shared/MemberCardPreviewModal";
import type { MemberCardRequest, RequestStatus } from "@/types";
import { formatShortDate } from "@/utils/date";

const STATUS_CONFIG: Record<
  RequestStatus,
  { label: string; variant: "sand" | "success" | "danger" }
> = {
  PENDING: { label: "Menunggu", variant: "sand" },
  APPROVED: { label: "Disetujui", variant: "success" },
  REJECTED: { label: "Ditolak", variant: "danger" },
};

interface MemberRequestsTableProps {
  requests: MemberCardRequest[];
  hasActiveFilter: boolean;
  onResetFilters: () => void;
  onApprove: (id: string) => void;
  onReject: (req: MemberCardRequest) => void;
  onPreview: (req: MemberCardRequest) => void;
}

export default function MemberRequestsTable({
  requests,
  hasActiveFilter,
  onResetFilters,
  onApprove,
  onReject,
  onPreview,
}: MemberRequestsTableProps) {
  if (requests.length === 0) {
    return (
      <EmptyState
        icon={<CreditCard className="w-5 h-5" />}
        title="Tidak ada data pendaftar"
        description={
          hasActiveFilter
            ? "Tidak ada pendaftar yang cocok dengan filter status atau pencarian Anda."
            : "Belum ada pengajuan kartu jemaat yang masuk."
        }
        action={
          hasActiveFilter ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-primary hover:bg-surface-container"
            >
              Reset Filter
            </button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant/30 bg-surface-container-low/60 text-[11px] font-bold uppercase tracking-wider text-secondary">
              <th className="py-3.5 px-5">Pemohon</th>
              <th className="py-3.5 px-4">Nomor WA &amp; Alamat</th>
              <th className="py-3.5 px-4">Tanggal Daftar</th>
              <th className="py-3.5 px-4">Status &amp; Nomor Kartu</th>
              <th className="py-3.5 px-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/25 text-sm">
            {requests.map((r) => {
              const statusMeta = STATUS_CONFIG[r.status];
              return (
                <tr key={r.id} className="hover:bg-surface-container-low/40 transition-colors">
                  <td className="py-4 px-5 min-w-[200px]">
                    <p className="font-serif text-base text-primary">{r.fullName}</p>
                    <p className="text-xs text-secondary mt-0.5">
                      {r.birthPlace}, {formatShortDate(r.birthDate)}
                    </p>
                  </td>

                  <td className="py-4 px-4 min-w-[210px] space-y-1">
                    <a
                      href={`https://wa.me/${normalizeWhatsappNumber(r.phone)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{r.phone}</span>
                    </a>
                    <p className="text-xs text-secondary line-clamp-1">{r.address}</p>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap text-xs text-secondary">
                    {formatShortDate(r.submittedAt)}
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap space-y-1">
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                    {r.cardNumber && (
                      <p className="font-mono text-xs font-semibold text-primary">
                        {r.cardNumber}
                      </p>
                    )}
                    {r.rejectReason && (
                      <p className="text-[11px] text-red-700 max-w-52 whitespace-normal">
                        {r.rejectReason}
                      </p>
                    )}
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="flex justify-end gap-2">
                      {r.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            onClick={() => onApprove(r.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Setujui</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onReject(r)}
                            className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        </>
                      )}
                      {r.status === "APPROVED" && (
                        <button
                          type="button"
                          onClick={() => onPreview(r)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-primary hover:bg-surface-container"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview Kartu</span>
                        </button>
                      )}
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
