"use client";

import type { AuditLogEntry } from "@/types";

export default function AuditTrailList({ logs }: { logs: AuditLogEntry[] }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 divide-y divide-outline-variant/25">
      {logs.length === 0 ? (
        <div className="p-10 text-center text-sm text-secondary">
          Belum ada aktivitas tercatat di audit trail.
        </div>
      ) : (
        logs.map((log) => (
          <div
            key={log.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-surface-container text-[10px] font-bold uppercase tracking-wider text-primary">
                  {log.action}
                </span>
                <span className="text-xs font-semibold text-on-surface">{log.actorName}</span>
                <span className="text-[11px] text-secondary">({log.actorRole})</span>
                <span className="text-[11px] text-secondary">pada {log.target}</span>
              </div>
              <p className="text-sm text-on-surface">{log.detail}</p>
            </div>
            <span className="text-xs text-secondary whitespace-nowrap">
              {new Intl.DateTimeFormat("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(log.timestamp))}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
