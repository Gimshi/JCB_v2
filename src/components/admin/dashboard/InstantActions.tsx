"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, BookOpen, Check, CreditCard, HandHeart } from "lucide-react";
import { approveMemberAction } from "@/actions/member.actions";
import { updateServiceStatusAction } from "@/actions/service.actions";
import { updateDevotionalAction } from "@/actions/devotional.actions";
import { departmentLabel } from "@/lib/departments";
import type { DashboardSummary } from "@/services/dashboardService";
import { formatShortDate } from "@/utils/date";

interface Props {
  members: DashboardSummary["members"]["pendingItems"];
  applications: DashboardSummary["applications"]["freshItems"];
  drafts: DashboardSummary["devotionals"]["drafts"];
  canManagePersonal: boolean;
}

function Panel({
  icon,
  title,
  empty,
  children,
  count,
}: {
  icon: React.ReactNode;
  title: string;
  empty: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm">
      <header className="px-5 py-4 border-b border-outline-variant/20 flex items-center gap-2">
        <span className="text-secondary">{icon}</span>
        <h3 className="font-serif text-base text-primary">{title}</h3>
      </header>
      {count === 0 ? <p className="p-5 text-xs text-secondary">{empty}</p> : <ul className="divide-y divide-outline-variant/20">{children}</ul>}
    </section>
  );
}

function Row({
  title,
  meta,
  label,
  busy,
  onClick,
}: {
  title: string;
  meta: string;
  label: string;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <li className="px-5 py-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-on-surface truncate">{title}</p>
        <p className="text-[11px] text-secondary truncate">{meta}</p>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={onClick}
        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[11px] font-semibold uppercase tracking-wider disabled:opacity-50"
      >
        <Check className="w-3.5 h-3.5" /> {label}
      </button>
    </li>
  );
}

export default function InstantActions({ members, applications, drafts, canManagePersonal }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());

  async function run(id: string, task: () => Promise<{ ok: boolean; error?: { message: string } }>) {
    setError("");
    setBusyId(id);
    try {
      const res = await task();
      if (!res.ok) {
        setError(res.error?.message ?? "Aksi gagal.");
        return;
      }
      setDoneIds((prev) => new Set(prev).add(id));
      startTransition(() => router.refresh());
    } finally {
      setBusyId(null);
    }
  }

  const visibleMembers = members.filter((m) => !doneIds.has(m.id));
  const visibleApps = applications.filter((a) => !doneIds.has(a.id));
  const visibleDrafts = drafts.filter((d) => !doneIds.has(d.id));

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {canManagePersonal && (
          <Panel
            icon={<CreditCard className="w-4 h-4" />}
            title="Setujui Kartu Jemaat"
            empty="Tidak ada pengajuan menunggu."
            count={visibleMembers.length}
          >
            {visibleMembers.map((m) => (
              <Row
                key={m.id}
                title={m.fullName}
                meta={`Diajukan ${formatShortDate(m.submittedAt)}`}
                label="Setujui"
                busy={busyId === m.id}
                onClick={() => run(m.id, () => approveMemberAction(m.id))}
              />
            ))}
          </Panel>
        )}
        {canManagePersonal && (
          <Panel
            icon={<HandHeart className="w-4 h-4" />}
            title="Tindak Lanjut Pelayanan"
            empty="Tidak ada pendaftar baru."
            count={visibleApps.length}
          >
            {visibleApps.map((a) => (
              <Row
                key={a.id}
                title={a.fullName}
                meta={departmentLabel(a.department)}
                label="Dihubungi"
                busy={busyId === a.id}
                onClick={() => run(a.id, () => updateServiceStatusAction(a.id, "CONTACTED"))}
              />
            ))}
          </Panel>
        )}
        <Panel
          icon={<BookOpen className="w-4 h-4" />}
          title="Terbitkan Renungan"
          empty="Tidak ada renungan berstatus draft."
          count={visibleDrafts.length}
        >
          {visibleDrafts.map((d) => (
            <Row
              key={d.id}
              title={d.title}
              meta={`${formatShortDate(d.date)}${d.verse ? ` · ${d.verse}` : ""}`}
              label="Terbitkan"
              busy={busyId === d.id}
              onClick={() =>
                run(d.id, () =>
                  updateDevotionalAction(d.id, {
                    title: d.title,
                    date: d.date,
                    verse: d.verse,
                    content: d.content,
                    status: "PUBLISHED",
                  }),
                )
              }
            />
          ))}
        </Panel>
      </div>
    </div>
  );
}
