import { Gauge } from "lucide-react";
import type { MonthlyQuotaDto } from "@/services/memberService";

/** Ringkasan sisa kuota kartu bulan berjalan, supaya admin tahu sebelum approve ditolak (409). */
export default function QuotaIndicator({ quota }: { quota: Pick<MonthlyQuotaDto, "label" | "used" | "max"> }) {
  const remaining = Math.max(quota.max - quota.used, 0);
  const full = remaining === 0;
  const low = !full && remaining <= 10;

  const tone = full
    ? "border-red-200 bg-red-50 text-red-900"
    : low
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-outline-variant/40 bg-surface-container-lowest text-secondary";

  return (
    <div role="status" className={`rounded-xl border px-4 py-3 text-xs flex flex-wrap items-center gap-x-3 gap-y-1 ${tone}`}>
      <Gauge className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        Kuota {quota.label}:{" "}
        <strong className="font-semibold">
          {quota.used}/{quota.max}
        </strong>
      </span>
      <span>
        {full
          ? "Kuota bulan ini penuh. Persetujuan baru baru bisa dilakukan bulan depan."
          : low
            ? `Tersisa ${remaining} nomor kartu bulan ini.`
            : `${remaining} nomor kartu tersisa.`}
      </span>
    </div>
  );
}
