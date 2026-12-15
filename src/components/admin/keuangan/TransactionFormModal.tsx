"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import AdminModal from "@/components/ui/atoms/AdminModal";
import type { FinancialAccount, TransactionType } from "@/types";
import { formatRupiah } from "@/utils/currency";
import { CATEGORIES_BY_TYPE } from "./constants";

export interface TransactionFormValues {
  type: TransactionType;
  accountId: string;
  category: string;
  amount: string;
  transactionDate: string;
  description: string;
  proofUrl: string;
  proofName: string;
}

interface TransactionFormModalProps {
  open: boolean;
  accounts: FinancialAccount[];
  defaultAccountId: string;
  onClose: () => void;
  onSave: (values: TransactionFormValues) => void;
}

export default function TransactionFormModal({
  open,
  accounts,
  defaultAccountId,
  onClose,
  onSave,
}: TransactionFormModalProps) {
  const [form, setForm] = useState<TransactionFormValues>({
    type: "IN",
    accountId: defaultAccountId,
    category: CATEGORIES_BY_TYPE.IN[0],
    amount: "",
    transactionDate: "2026-12-15",
    description: "",
    proofUrl: "",
    proofName: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof TransactionFormValues, string>>>({});

  function handleProofUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setErrors((prev) => ({
        ...prev,
        proofUrl: "Lampiran harus berupa gambar (JPG, PNG) atau PDF.",
      }));
      return;
    }
    const url = file.type.startsWith("image/") ? URL.createObjectURL(file) : "";
    setForm((prev) => ({ ...prev, proofUrl: url, proofName: file.name }));
    setErrors((prev) => ({ ...prev, proofUrl: undefined }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof TransactionFormValues, string>> = {};
    const numericAmount = Number(form.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = "Nominal harus lebih besar dari Rp 0.";
    }
    if (!form.transactionDate) {
      nextErrors.transactionDate = "Tanggal transaksi wajib diisi.";
    }
    if (form.description.trim().length < 5) {
      nextErrors.description = "Keterangan transaksi minimal 5 karakter.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSave(form);
  }

  const inputClass =
    "w-full rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <AdminModal
      open={open}
      onClose={onClose}
      eyebrow="Manajemen Keuangan"
      title="Catat Transaksi Kas"
      titleId="trx-modal-title"
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-surface-container border border-outline-variant/40">
          {(["IN", "OUT"] as const).map((t) => {
            const active = form.type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    type: t,
                    category: CATEGORIES_BY_TYPE[t][0],
                  }))
                }
                className={`py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? t === "IN"
                      ? "bg-emerald-800 text-white"
                      : "bg-red-700 text-white"
                    : "text-secondary hover:text-primary"
                }`}
              >
                {t === "IN" ? "Kas Masuk (Pemasukan)" : "Kas Keluar (Pengeluaran)"}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Akun Kas
            <select
              value={form.accountId}
              onChange={(e) => setForm({ ...form, accountId: e.target.value })}
              className={inputClass}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Kategori
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              {CATEGORIES_BY_TYPE[form.type].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Nominal (Rupiah) *
            <input
              type="number"
              min={1000}
              step={500}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="Contoh: 1500000"
              className={inputClass}
            />
            {Number(form.amount) > 0 && (
              <span className="text-[11px] font-medium text-primary block">
                Pratinjau: {formatRupiah(Number(form.amount))}
              </span>
            )}
            {errors.amount && <span className="text-red-700 font-normal">{errors.amount}</span>}
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary">
            Tanggal Transaksi *
            <input
              type="date"
              value={form.transactionDate}
              onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
              className={inputClass}
            />
            {errors.transactionDate && (
              <span className="text-red-700 font-normal">{errors.transactionDate}</span>
            )}
          </label>

          <label className="block space-y-1 text-xs font-semibold text-secondary sm:col-span-2">
            Keterangan Transaksi *
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Tuliskan rincian sumber pemasukan atau tujuan pengeluaran..."
              className={inputClass}
            />
            {errors.description && (
              <span className="text-red-700 font-normal">{errors.description}</span>
            )}
          </label>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-secondary">
            Lampiran Foto Nota / Bukti Transfer
          </span>
          <div className="p-4 rounded-xl border border-dashed border-outline-variant bg-surface-container-low/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-on-surface">
                {form.proofName ? form.proofName : "Belum ada lampiran dipilih"}
              </p>
              <p className="text-[11px] text-secondary">
                Format JPG, PNG, atau PDF. Dicatat otomatis atas nama Bendahara aktif.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-primary cursor-pointer hover:bg-surface-container">
                <Upload className="w-3.5 h-3.5" />
                <span>Unggah Nota</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleProofUpload}
                  className="sr-only"
                />
              </label>
              {form.proofName && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, proofUrl: "", proofName: "" }))}
                  className="px-2.5 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  Hapus
                </button>
              )}
            </div>
          </div>
          {form.proofUrl && (
            <img
              src={form.proofUrl}
              alt="Pratinjau bukti nota"
              className="w-full max-h-48 object-contain rounded-xl border border-outline-variant/40 bg-surface"
            />
          )}
          {errors.proofUrl && <p className="text-xs text-red-700">{errors.proofUrl}</p>}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-outline-variant/30">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container"
          >
            Simpan Transaksi
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
