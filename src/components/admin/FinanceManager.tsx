"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, History, Plus, Receipt, RefreshCw, Search } from "lucide-react";
import ConfirmDeleteModal from "@/components/ui/atoms/ConfirmDeleteModal";
import EmptyStateCard from "@/components/ui/atoms/EmptyStateCard";
import StatusToast from "@/components/ui/atoms/StatusToast";
import TableSkeleton from "@/components/ui/atoms/TableSkeleton";
import type {
  AuditLogEntry,
  FinancialAccount,
  FinancialTransaction,
  TransactionType,
} from "@/types";
import { formatRupiah } from "@/utils/currency";
import AccountBalanceGrid from "./keuangan/AccountBalanceGrid";
import AuditTrailList from "./keuangan/AuditTrailList";
import { formatMonthLabel, getMonthKey } from "./keuangan/constants";
import FinanceSummaryStrip from "./keuangan/FinanceSummaryStrip";
import ProofPreviewModal from "./keuangan/ProofPreviewModal";
import TransactionFormModal, { type TransactionFormValues } from "./keuangan/TransactionFormModal";
import TransactionsTable from "./keuangan/TransactionsTable";

export default function FinanceManager({
  initialAccounts,
  initialTransactions,
  initialLogs,
}: {
  initialAccounts: FinancialAccount[];
  initialTransactions: FinancialTransaction[];
  initialLogs: AuditLogEntry[];
}) {
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(initialTransactions);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialLogs);
  const [activeTab, setActiveTab] = useState<"transactions" | "audit">("transactions");

  const [search, setSearch] = useState("");
  const [accountFilter, setAccountFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | TransactionType>("ALL");
  const [monthFilter, setMonthFilter] = useState<string>("ALL");

  const [modalKey, setModalKey] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [proofModalTrx, setProofModalTrx] = useState<FinancialTransaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FinancialTransaction | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const accountMap = useMemo(() => {
    const map = new Map<string, FinancialAccount>();
    initialAccounts.forEach((acc) => map.set(acc.id, acc));
    return map;
  }, [initialAccounts]);

  const accountBalances = useMemo(
    () =>
      initialAccounts.map((acc) => {
        const delta = transactions
          .filter((t) => t.accountId === acc.id)
          .reduce((sum, t) => (t.type === "IN" ? sum + t.amount : sum - t.amount), 0);
        return { ...acc, currentBalance: acc.initialBalance + delta };
      }),
    [initialAccounts, transactions]
  );

  const totalBalance = useMemo(
    () => accountBalances.reduce((sum, a) => sum + a.currentBalance, 0),
    [accountBalances]
  );

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(getMonthKey(t.transactionDate)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((t) => (accountFilter === "ALL" ? true : t.accountId === accountFilter))
      .filter((t) => (typeFilter === "ALL" ? true : t.type === typeFilter))
      .filter((t) => (monthFilter === "ALL" ? true : getMonthKey(t.transactionDate) === monthFilter))
      .filter((t) => {
        if (!q) return true;
        return (
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.createdBy.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));
  }, [transactions, search, accountFilter, typeFilter, monthFilter]);

  const summary = useMemo(() => {
    const totalIn = filteredTransactions
      .filter((t) => t.type === "IN")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalOut = filteredTransactions
      .filter((t) => t.type === "OUT")
      .reduce((sum, t) => sum + t.amount, 0);
    return { totalIn, totalOut, net: totalIn - totalOut };
  }, [filteredTransactions]);

  function openCreateModal() {
    setModalKey((k) => k + 1);
    setIsModalOpen(true);
  }

  function handleSaveTransaction(values: TransactionFormValues) {
    const amount = Math.round(Number(values.amount));
    const accountName = accountMap.get(values.accountId)?.name || "Kas Utama";
    const nowIso = new Date().toISOString();

    const newTrx: FinancialTransaction = {
      id: `trx-${Date.now()}`,
      type: values.type,
      amount,
      accountId: values.accountId,
      category: values.category,
      description: values.description.trim(),
      proofUrl: values.proofUrl || null,
      proofName: values.proofName || null,
      createdBy: "Sari Wijaya (Bendahara)",
      transactionDate: values.transactionDate,
      createdAt: nowIso,
    };

    setTransactions((prev) => [newTrx, ...prev]);
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        action: "CREATE",
        actorName: "Sari Wijaya",
        actorRole: "BENDAHARA",
        target: accountName,
        detail: `Mencatat ${values.type === "IN" ? "pemasukan" : "pengeluaran"} ${values.category} sebesar ${formatRupiah(amount)}`,
        timestamp: nowIso,
      },
      ...prev,
    ]);
    setIsModalOpen(false);
    setToast("Transaksi kas berhasil dicatat dan masuk ke audit trail (mode statis).");
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const accountName = accountMap.get(deleteTarget.accountId)?.name || "Kas";
    setTransactions((prev) => prev.filter((t) => t.id !== deleteTarget.id));
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        action: "DELETE",
        actorName: "Sari Wijaya",
        actorRole: "BENDAHARA",
        target: accountName,
        detail: `Menghapus catatan transaksi "${deleteTarget.description}" (${formatRupiah(deleteTarget.amount)})`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
    setToast("Catatan transaksi dihapus dan tercatat di audit trail.");
    setDeleteTarget(null);
  }

  function handleExportCsv() {
    const header = ["Tanggal", "Akun Kas", "Tipe", "Kategori", "Keterangan", "Nominal (IDR)", "Dicatat Oleh"];
    const rows = filteredTransactions.map((t) => [
      t.transactionDate,
      accountMap.get(t.accountId)?.name || t.accountId,
      t.type === "IN" ? "Pemasukan" : "Pengeluaran",
      t.category,
      `"${t.description.replace(/"/g, '""')}"`,
      String(t.amount),
      `"${t.createdBy.replace(/"/g, '""')}"`,
    ]);

    const csvContent = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ringkasan-kas-${monthFilter === "ALL" ? "semua" : monthFilter}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        action: "EXPORT",
        actorName: "Sari Wijaya",
        actorRole: "BENDAHARA",
        target: "Laporan Kas",
        detail: `Mengunduh ringkasan kas (${filteredTransactions.length} transaksi)`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
    setToast("Ringkasan kas berhasil diunduh sebagai file CSV.");
  }

  function handleRefresh() {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setToast("Data kas dan audit trail diperbarui.");
    }, 500);
  }

  function resetFilters() {
    setSearch("");
    setAccountFilter("ALL");
    setTypeFilter("ALL");
    setMonthFilter("ALL");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="inline-flex rounded-xl bg-surface-container p-1 border border-outline-variant/40 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("transactions")}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
              activeTab === "transactions"
                ? "bg-primary text-on-primary"
                : "text-secondary hover:text-primary"
            }`}
          >
            Riwayat Transaksi ({filteredTransactions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("audit")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
              activeTab === "audit" ? "bg-primary text-on-primary" : "text-secondary hover:text-primary"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail ({auditLogs.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 bg-surface-container-lowest text-xs font-semibold text-secondary hover:bg-surface-container disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Muat Ulang</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredTransactions.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 bg-surface-container-lowest text-xs font-semibold text-primary hover:bg-surface-container disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      <StatusToast message={toast} onDismiss={() => setToast(null)} />

      <AccountBalanceGrid
        accounts={accountBalances}
        totalBalance={totalBalance}
        selectedAccountId={accountFilter}
        onSelectAccount={setAccountFilter}
      />

      {activeTab === "transactions" ? (
        <>
          <FinanceSummaryStrip
            totalIn={summary.totalIn}
            totalOut={summary.totalOut}
            net={summary.net}
          />

          <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/40 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari keterangan, kategori, atau pencatat..."
                aria-label="Cari transaksi"
                className="w-full rounded-xl border border-outline-variant/60 pl-10 pr-4 py-2.5 text-sm bg-surface text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              />
            </div>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter bulan laporan"
              className="rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface text-on-surface"
            >
              <option value="ALL">Semua Bulan</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "ALL" | TransactionType)}
              aria-label="Filter tipe transaksi"
              className="rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface text-on-surface"
            >
              <option value="ALL">Semua Tipe (Masuk &amp; Keluar)</option>
              <option value="IN">Pemasukan (Kas Masuk)</option>
              <option value="OUT">Pengeluaran (Kas Keluar)</option>
            </select>
          </div>

          {isRefreshing ? (
            <TableSkeleton rows={4} />
          ) : filteredTransactions.length === 0 ? (
            <EmptyStateCard
              icon={<Receipt className="w-5 h-5 text-secondary" />}
              title="Belum ada transaksi sesuai filter"
              description="Coba ubah filter bulan atau akun kas, atau catat transaksi baru untuk periode ini."
              actions={
                <>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
                  >
                    Reset Filter
                  </button>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
                  >
                    Catat Transaksi
                  </button>
                </>
              }
            />
          ) : (
            <TransactionsTable
              transactions={filteredTransactions}
              accountMap={accountMap}
              onPreviewProof={setProofModalTrx}
              onDelete={setDeleteTarget}
            />
          )}
        </>
      ) : (
        <AuditTrailList logs={auditLogs} />
      )}

      {isModalOpen && (
        <TransactionFormModal
          key={modalKey}
          open={isModalOpen}
          accounts={initialAccounts}
          defaultAccountId={
            accountFilter !== "ALL" ? accountFilter : initialAccounts[0]?.id || "acc-utama"
          }
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTransaction}
        />
      )}

      <ProofPreviewModal
        transaction={proofModalTrx}
        onClose={() => setProofModalTrx(null)}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Catatan Transaksi?"
        titleId="delete-trx-title"
        description={
          deleteTarget ? (
            <>
              Transaksi <strong className="text-on-surface">{deleteTarget.description}</strong>{" "}
              senilai{" "}
              <strong className="text-on-surface">{formatRupiah(deleteTarget.amount)}</strong> akan
              dihapus dan dicatat di audit trail.
            </>
          ) : null
        }
      />
    </div>
  );
}
