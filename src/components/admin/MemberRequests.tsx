"use client";

import { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { approveMemberAction, rejectMemberAction } from "@/actions/member.actions";
import MemberCardPreviewModal from "@/components/shared/MemberCardPreviewModal";
import type { MonthlyQuotaDto } from "@/services/memberService";
import type { MemberCardRequest, RequestStatus } from "@/types";
import MemberRequestsFilterBar from "./kartu/MemberRequestsFilterBar";
import MemberRequestsTable from "./kartu/MemberRequestsTable";
import QuotaIndicator from "./kartu/QuotaIndicator";
import RejectRequestModal from "./kartu/RejectRequestModal";

export default function MemberRequests({
  initial,
  initialQuota,
}: {
  initial: MemberCardRequest[];
  initialQuota: MonthlyQuotaDto;
}) {
  const [items, setItems] = useState<MemberCardRequest[]>(initial);
  const [tab, setTab] = useState<RequestStatus | "ALL">("PENDING");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<MemberCardRequest | null>(null);
  const [rejecting, setRejecting] = useState<MemberCardRequest | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [quotaUsed, setQuotaUsed] = useState(initialQuota.used);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((i) => (tab === "ALL" ? true : i.status === tab))
      .filter((i) => {
        if (!q) return true;
        return (
          i.fullName.toLowerCase().includes(q) ||
          i.waNumber.toLowerCase().includes(q) ||
          (i.cardNumber || "").toLowerCase().includes(q)
        );
      });
  }, [items, tab, search]);

  async function handleApprove(id: string) {
    setErrorMsg("");
    const wasPending = items.find((p) => p.id === id)?.status === "PENDING";
    const res = await approveMemberAction(id);
    if (!res.ok) {
      setErrorMsg(res.error.message);
      return;
    }
    // Approve idempoten: hanya pengajuan yang baru disetujui yang memakai satu nomor kuota.
    if (wasPending) setQuotaUsed((n) => Math.min(n + 1, initialQuota.max));
    setItems((prev) => prev.map((p) => (p.id === id ? res.data : p)));
    setPreview(res.data);
  }

  async function handleConfirmReject(reason: string) {
    if (!rejecting) return;
    setErrorMsg("");
    const res = await rejectMemberAction(rejecting.id, reason);
    if (!res.ok) {
      setErrorMsg(res.error.message);
      setRejecting(null);
      return;
    }
    setItems((prev) => prev.map((p) => (p.id === rejecting.id ? res.data : p)));
    setRejecting(null);
  }

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <QuotaIndicator quota={{ ...initialQuota, used: quotaUsed }} />

      <MemberRequestsFilterBar
        items={items}
        activeTab={tab}
        search={search}
        onTabChange={setTab}
        onSearchChange={setSearch}
      />

      <MemberRequestsTable
        requests={visible}
        hasActiveFilter={Boolean(search || tab !== "ALL")}
        onResetFilters={() => {
          setSearch("");
          setTab("ALL");
        }}
        onApprove={handleApprove}
        onReject={setRejecting}
        onPreview={setPreview}
      />

      <MemberCardPreviewModal request={preview} onClose={() => setPreview(null)} />

      <RejectRequestModal
        key={rejecting ? rejecting.id : "closed"}
        request={rejecting}
        onClose={() => setRejecting(null)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}
