"use client";

export default function TableSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-6 space-y-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 animate-pulse">
          <div className="space-y-2 flex-1">
            <div className="h-4 w-1/3 rounded bg-surface-container-high" />
            <div className="h-3 w-1/2 rounded bg-surface-container" />
          </div>
          <div className="h-8 w-24 rounded-lg bg-surface-container-high" />
        </div>
      ))}
    </div>
  );
}
