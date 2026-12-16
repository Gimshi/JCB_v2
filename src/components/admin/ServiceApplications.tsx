"use client";

import { useState } from "react";
import { AlertCircle, Trash2 } from "lucide-react";
import { deleteServiceApplicationAction, updateServiceStatusAction } from "@/actions/service.actions";
import { departmentLabel } from "@/lib/departments";
import type { ServiceApplicationDto } from "@/services/serviceApplicationService";
import { formatShortDate } from "@/utils/date";

const STATUS_LABEL = { NEW: "Baru", CONTACTED: "Sudah Dihubungi", DONE: "Selesai" } as const;
const STATUS_STYLE = {
  NEW: "bg-secondary-fixed text-primary",
  CONTACTED: "bg-blue-100 text-blue-800",
  DONE: "bg-green-100 text-green-800",
} as const;

type Filter = "ALL" | keyof typeof STATUS_LABEL;

export default function ServiceApplications({ initial }: { initial: ServiceApplicationDto[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [errorMsg, setErrorMsg] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const shown = items.filter((i) => filter === "ALL" || i.status === filter);

  async function changeStatus(id: string, status: string) {
    setErrorMsg("");
    setBusyId(id);
    try {
      const res = await updateServiceStatusAction(id, status);
      if (!res.ok) return setErrorMsg(res.error.message);
      setItems((prev) => prev.map((i) => (i.id === id ? res.data : i)));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus pendaftaran ini? Tindakan tidak dapat dibatalkan.")) return;
    setErrorMsg("");
    setBusyId(id);
    try {
      const res = await deleteServiceApplicationAction(id);
      if (!res.ok) return setErrorMsg(res.error.message);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(["ALL", "NEW", "CONTACTED", "DONE"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${
              filter === f ? "bg-primary text-on-primary border-primary" : "border-outline-variant/50 text-secondary hover:bg-surface-container"
            }`}
          >
            {f === "ALL" ? "Semua" : STATUS_LABEL[f]}
          </button>
        ))}
      </div>

      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm divide-y divide-outline-variant/20">
        {shown.length === 0 && <p className="p-8 text-center text-xs text-secondary">Belum ada pendaftar pelayanan.</p>}
        {shown.map((i) => (
          <div key={i.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_STYLE[i.status]}`}>
                  {STATUS_LABEL[i.status]}
                </span>
                <span className="text-xs text-secondary">{formatShortDate(i.submittedAt)}</span>
              </div>
              <p className="font-serif text-lg text-primary">{i.fullName}</p>
              <p className="text-xs text-secondary">{departmentLabel(i.department)}</p>
              <p className="text-xs text-secondary">
                <a className="underline" href={`https://wa.me/${i.waNumber}`} target="_blank" rel="noopener noreferrer">
                  +{i.waNumber}
                </a>{" "}
                · {i.email}
                {i.cgName && ` · CG: ${i.cgName}`}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label={`Status ${i.fullName}`}
                value={i.status}
                disabled={busyId === i.id}
                onChange={(e) => changeStatus(i.id, e.target.value)}
                className="rounded-xl border border-outline-variant/50 px-3 py-2 text-xs bg-surface-container-lowest"
              >
                {Object.entries(STATUS_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={busyId === i.id}
                onClick={() => remove(i.id)}
                aria-label="Hapus"
                className="p-2 rounded-lg border border-outline-variant/50 hover:bg-surface-container"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
