"use client";

import { Wallet } from "lucide-react";
import type { FinancialAccount } from "@/types";
import { formatRupiah } from "@/utils/currency";

export interface AccountWithBalance extends FinancialAccount {
  currentBalance: number;
}

interface AccountBalanceGridProps {
  accounts: AccountWithBalance[];
  totalBalance: number;
  selectedAccountId: string;
  onSelectAccount: (accountId: string) => void;
}

export default function AccountBalanceGrid({
  accounts,
  totalBalance,
  selectedAccountId,
  onSelectAccount,
}: AccountBalanceGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      <button
        type="button"
        onClick={() => onSelectAccount("ALL")}
        className={`text-left p-5 rounded-2xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          selectedAccountId === "ALL"
            ? "bg-primary text-on-primary border-primary"
            : "bg-surface-container-lowest border-outline-variant/40 hover:bg-surface-container-low"
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`text-[11px] font-bold uppercase tracking-widest ${
              selectedAccountId === "ALL" ? "text-secondary-fixed" : "text-secondary"
            }`}
          >
            Total Seluruh Kas
          </span>
          <Wallet
            className={`w-4 h-4 ${
              selectedAccountId === "ALL" ? "text-secondary-fixed" : "text-secondary"
            }`}
          />
        </div>
        <p className="font-serif text-2xl font-medium mt-2">{formatRupiah(totalBalance)}</p>
        <p
          className={`text-xs mt-1 ${
            selectedAccountId === "ALL" ? "text-on-primary-container" : "text-secondary"
          }`}
        >
          Gabungan {accounts.length} akun kas aktif
        </p>
      </button>

      {accounts.map((acc) => {
        const selected = selectedAccountId === acc.id;
        return (
          <button
            key={acc.id}
            type="button"
            onClick={() => onSelectAccount(selected ? "ALL" : acc.id)}
            className={`text-left p-5 rounded-2xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              selected
                ? "bg-secondary-container/80 border-secondary"
                : "bg-surface-container-lowest border-outline-variant/40 hover:bg-surface-container-low"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">
                {acc.name}
              </span>
              {selected && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-primary text-on-primary">
                  Difilter
                </span>
              )}
            </div>
            <p className="font-serif text-2xl font-medium text-primary mt-2">
              {formatRupiah(acc.currentBalance)}
            </p>
            <p className="text-xs text-secondary mt-1 line-clamp-1">{acc.description}</p>
          </button>
        );
      })}
    </div>
  );
}
