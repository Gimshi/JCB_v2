"use client";

import { useState } from "react";
import { Check, X, Eye } from "lucide-react";
import type { MemberCardRequest, RequestStatus } from "@/types";
import { formatShortDate } from "@/utils/date";

const TABS: { key: RequestStatus | "ALL"; label: string }[] = [
  { key: "PENDING", label: "Menunggu" },
  { key: "APPROVED", label: "Disetujui" },
  { key: "REJECTED", label: "Ditolak" },
  { key: "ALL", label: "Semua" },
];

const BADGE: Record<RequestStatus, string> = {
  PENDING: "bg-secondary-fixed text-primary",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
};

function MemberCard({ req }: { req: MemberCardRequest }) {
  return (
    <div className="w-full max-w-sm aspect-[1.586/1] rounded-2xl bg-primary text-on-primary p-6 flex flex-col justify-between shadow-xl border border-white/10">
      <div className="flex items-center justify-between">
        <span className="font-serif text-lg">JCB Permata</span>
        <span className="text-[10px] uppercase tracking-[0.25em] text-secondary-fixed">Kartu Jemaat</span>
      </div>
      <div className="space-y-1">
        <p className="font-serif text-2xl leading-tight">{req.fullName}</p>
        <p className="text-xs text-on-primary-container">
          {req.birthPlace}, {formatShortDate(req.birthDate)}
        </p>
      </div>
      <div className="flex items-end justify-between">
        <span className="font-mono text-sm tracking-widest text-secondary-fixed">{req.cardNumber}</span>
        <span className="text-[10px] text-on-primary-container">Anggota Jemaat</span>
      </div>
    </div>
  );
}

export default function MemberRequests({ initial }: { initial: MemberCardRequest[] }) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<RequestStatus | "ALL">("PENDING");
  const [preview, setPreview] = useState<MemberCardRequest | null>(null);
  const [rejecting, setRejecting] = useState<MemberCardRequest | null>(null);
  const [reason, setReason] = useState("");

  const visible = tab === "ALL" ? items : items.filter((i) => i.status === tab);

  function approve(id: string) {
    const issued = items.filter((p) => p.cardNumber).length + 1;
    const cardNumber = `JCB-2026-${String(issued).padStart(5, "0")}`;
    const next = items.map((p) => (p.id === id ? { ...p, status: "APPROVED" as const, cardNumber } : p));
    setItems(next);
    setPreview(next.find((p) => p.id === id) ?? null);
  }

  function confirmReject() {
    if (!rejecting || !reason.trim()) return;
    setItems((prev) =>
      prev.map((p) => (p.id === rejecting.id ? { ...p, status: "REJECTED" as const, rejectReason: reason.trim() } : p)),
    );
    setRejecting(null);
    setReason("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border transition-colors ${
              tab === t.key
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface-container-lowest text-secondary border-outline-variant/30 hover:bg-surface-container"
            }`}
          >
            {t.label} ({t.key === "ALL" ? items.length : items.filter((i) => i.status === t.key).length})
          </button>
        ))}
      </div>

      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-[11px] uppercase tracking-wider text-secondary border-b border-outline-variant/30">
            <tr>
              <th className="p-4">Nama</th>
              <th className="p-4">Kontak</th>
              <th className="p-4">Diajukan</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/20">
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-secondary text-xs">
                  Tidak ada pengajuan.
                </td>
              </tr>
            )}
            {visible.map((r) => (
              <tr key={r.id}>
                <td className="p-4">
                  <p className="font-serif text-primary">{r.fullName}</p>
                  <p className="text-xs text-secondary">
                    {r.birthPlace}, {formatShortDate(r.birthDate)}
                  </p>
                </td>
                <td className="p-4 text-xs text-secondary">
                  {r.phone}
                  <br />
                  {r.address}
                </td>
                <td className="p-4 text-xs text-secondary">{formatShortDate(r.submittedAt)}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${BADGE[r.status]}`}>
                    {r.status}
                  </span>
                  {r.rejectReason && <p className="text-[11px] text-red-700 mt-1 max-w-48">{r.rejectReason}</p>}
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    {r.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          onClick={() => approve(r.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejecting(r)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-secondary hover:bg-surface-container"
                        >
                          <X className="w-3.5 h-3.5" /> Tolak
                        </button>
                      </>
                    )}
                    {r.status === "APPROVED" && (
                      <button
                        type="button"
                        onClick={() => setPreview(r)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-primary hover:bg-surface-container"
                      >
                        <Eye className="w-3.5 h-3.5" /> Lihat Kartu
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div
            className="bg-surface-container-lowest rounded-2xl p-6 space-y-4 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl text-primary">Kartu Jemaat Terbit</h3>
            <MemberCard req={preview} />
            <p className="text-[11px] text-secondary">Mockup: kartu dibuat otomatis atas nama pemohon saat disetujui.</p>
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {rejecting && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl p-6 space-y-4 w-full max-w-md">
            <h3 className="font-serif text-xl text-primary">Tolak pengajuan {rejecting.fullName}</h3>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Alasan penolakan (wajib)"
              rows={3}
              className="w-full rounded-xl border border-outline-variant/50 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejecting(null);
                  setReason("");
                }}
                className="px-4 py-2 rounded-xl border border-outline-variant text-xs font-semibold text-secondary"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmReject}
                disabled={!reason.trim()}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold disabled:opacity-40"
              >
                Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
