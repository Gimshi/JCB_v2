import FinanceManager from "@/components/admin/FinanceManager";
import {
  MOCK_ACCOUNTS,
  MOCK_AUDIT_LOGS,
  MOCK_TRANSACTIONS,
} from "@/services/mockFinanceData";

export default function AdminKeuanganPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">
          MODUL BENDAHARA &amp; TRANSPARANSI KAS
        </span>
        <h1 className="font-serif text-3xl font-medium text-primary mt-1">
          Manajemen Keuangan
        </h1>
        <p className="text-sm text-secondary mt-1">
          Pencatatan kas masuk dan keluar, lampiran bukti nota, filter laporan bulanan, ekspor ringkasan, dan audit trail.
        </p>
      </div>

      <FinanceManager
        initialAccounts={MOCK_ACCOUNTS}
        initialTransactions={MOCK_TRANSACTIONS}
        initialLogs={MOCK_AUDIT_LOGS}
      />
    </div>
  );
}
