"use client";

import { useMemo, useState } from "react";
import MemberCardPreviewModal from "@/components/shared/MemberCardPreviewModal";
import type { MemberCardRequest, RequestStatus } from "@/types";
import MemberRequestsFilterBar from "./kartu/MemberRequestsFilterBar";
import MemberRequestsTable from "./kartu/MemberRequestsTable";
import RejectRequestModal from "./kartu/RejectRequestModal";

export default function MemberRequests({ initial }: { initial: MemberCardRequest[] }) {
  const [items, setItems] = useState<MemberCardRequest[]>(initial);
  const [tab, setTab] = useState<RequestStatus | "ALL">("PENDING");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<MemberCardRequest | null>(null);
  const [rejecting, setRejecting] = useState<MemberCardRequest | null>(null);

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

  function handleApprove(id: string) {
    const issued = items.filter((p) => p.cardNumber).length + 1;
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const cardNumber = `${ym}-${String(issued).padStart(2, "0")}`;
    const next = items.map((p) =>
      p.id === id ? { ...p, status: "APPROVED" as const, cardNumber } : p
    );
    setItems(next);
    setPreview(next.find((p) => p.id === id) ?? null);
  }

  function handleConfirmReject(reason: string) {
    if (!rejecting) return;
    setItems((prev) =>
      prev.map((p) =>
        p.id === rejecting.id ? { ...p, status: "REJECTED" as const, rejectReason: reason } : p
      )
    );
    setRejecting(null);
  }

  return (
    <div className="space-y-6">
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
