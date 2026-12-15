"use client";

import { FileCheck2, Trash2 } from "lucide-react";
import type { FinancialAccount, FinancialTransaction } from "@/types";
import { formatRupiah } from "@/utils/currency";
import { formatShortDate } from "@/utils/date";

interface TransactionsTableProps {
  transactions: FinancialTransaction[];
  accountMap: Map<string, FinancialAccount>;
  onPreviewProof: (trx: FinancialTransaction) => void;
  onDelete: (trx: FinancialTransaction) => void;
}

export default function TransactionsTable({
  transactions,
  accountMap,
  onPreviewProof,
  onDelete,
}: TransactionsTableProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant/30 bg-surface-container-low/60 text-[11px] font-bold uppercase tracking-wider text-secondary">
              <th className="py-3.5 px-5">Tanggal</th>
              <th className="py-3.5 px-4">Akun &amp; Kategori</th>
              <th className="py-3.5 px-4">Keterangan</th>
              <th className="py-3.5 px-4">Bukti Nota</th>
              <th className="py-3.5 px-4">Dicatat Oleh</th>
              <th className="py-3.5 px-4 text-right">Nominal</th>
              <th className="py-3.5 px-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/25 text-sm">
            {transactions.map((trx) => {
              const accountName = accountMap.get(trx.accountId)?.name || trx.accountId;
              return (
                <tr key={trx.id} className="hover:bg-surface-container-low/40 transition-colors">
                  <td className="py-4 px-5 whitespace-nowrap text-xs font-medium text-on-surface">
                    {formatShortDate(trx.transactionDate)}
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    <p className="text-xs font-semibold text-primary">{accountName}</p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                        trx.type === "IN"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-red-50 text-red-800 border-red-200"
                      }`}
                    >
                      {trx.category}
                    </span>
                  </td>

                  <td className="py-4 px-4 min-w-[220px]">
                    <p className="text-xs text-on-surface leading-relaxed">{trx.description}</p>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    {trx.proofUrl || trx.proofName ? (
                      <button
                        type="button"
                        onClick={() => onPreviewProof(trx)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-outline-variant/60 text-xs font-medium text-secondary hover:bg-surface-container"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 text-primary" />
                        <span className="max-w-[110px] truncate">
                          {trx.proofName || "Lihat Nota"}
                        </span>
                      </button>
                    ) : (
                      <span className="text-xs text-outline">Tidak ada</span>
                    )}
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap text-xs text-secondary">
                    {trx.createdBy}
                  </td>

                  <td
                    className={`py-4 px-4 whitespace-nowrap text-right font-semibold text-sm ${
                      trx.type === "IN" ? "text-emerald-800" : "text-red-700"
                    }`}
                  >
                    {trx.type === "IN" ? "+" : "-"} {formatRupiah(trx.amount)}
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap text-right">
                    <button
                      type="button"
                      onClick={() => onDelete(trx)}
                      aria-label={`Hapus transaksi ${trx.description}`}
                      className="p-2.5 rounded-lg border border-outline-variant/50 hover:bg-red-50 text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
