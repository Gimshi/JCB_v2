"use client";

import { ArrowDownLeft, ArrowUpRight, Receipt } from "lucide-react";
import { formatRupiah } from "@/utils/currency";

interface FinanceSummaryStripProps {
  totalIn: number;
  totalOut: number;
  net: number;
}

export default function FinanceSummaryStrip({
  totalIn,
  totalOut,
  net,
}: FinanceSummaryStripProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/40 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Pemasukan (Filter)
          </p>
          <p className="font-serif text-xl text-emerald-800 mt-1">{formatRupiah(totalIn)}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
          <ArrowDownLeft className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/40 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Pengeluaran (Filter)
          </p>
          <p className="font-serif text-xl text-red-700 mt-1">{formatRupiah(totalOut)}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
          <ArrowUpRight className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/40 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Selisih Bersih
          </p>
          <p className="font-serif text-xl text-primary mt-1">{formatRupiah(net)}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-surface-container text-secondary flex items-center justify-center">
          <Receipt className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
