import Link from "next/link";
import {
  CalendarRange,
  Wallet,
  CreditCard,
  CalendarDays,
  FileText,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";
import { MOCK_EVENTS } from "@/services/eventService";
import { MOCK_ACCOUNTS, MOCK_TRANSACTIONS } from "@/services/mockFinanceData";
import { formatRupiah } from "@/utils/currency";
import { formatShortDate } from "@/utils/date";

export default function AdminDashboardPage() {
  const publishedEvents = MOCK_EVENTS.filter((e) => e.status === "PUBLISHED").length;
  const totalBalance = MOCK_ACCOUNTS.reduce((accSum, acc) => {
    const delta = MOCK_TRANSACTIONS.filter((t) => t.accountId === acc.id).reduce(
      (sum, t) => (t.type === "IN" ? sum + t.amount : sum - t.amount),
      0
    );
    return accSum + acc.initialBalance + delta;
  }, 0);

  const recentTransactions = [...MOCK_TRANSACTIONS]
    .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
    .slice(0, 3);

  const upcomingEvents = [...MOCK_EVENTS]
    .sort((a, b) => new Date(a.dateStart).getTime() - new Date(b.dateStart).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">
          MANAJEMEN GEREJA
        </span>
        <h1 className="font-serif text-3xl font-medium text-primary mt-1">
          Ringkasan Dashboard
        </h1>
        <p className="text-sm text-secondary mt-1">
          Pusat pengelolaan acara, pencatatan keuangan kas, dan administrasi jemaat (data prototipe statis).
        </p>
      </div>

      {/* Primary Focus: Acara & Keuangan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Events Snapshot */}
        <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary-container text-secondary flex items-center justify-center">
                <CalendarRange className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-primary">Manajemen Acara</h2>
                <p className="text-xs text-secondary">
                  {publishedEvents} acara tayang dari {MOCK_EVENTS.length} total kegiatan
                </p>
              </div>
            </div>
            <Link
              href="/admin/acara"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
            >
              <span>Kelola Acara</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-outline-variant/25 border-t border-outline-variant/25">
            {upcomingEvents.map((evt) => (
              <div key={evt.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-on-surface truncate">{evt.title}</p>
                  <p className="text-xs text-secondary truncate">{evt.location}</p>
                </div>
                <span className="text-xs font-medium text-secondary whitespace-nowrap">
                  {formatShortDate(evt.dateStart)}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Finance Snapshot */}
        <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary-container text-secondary flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-primary">Manajemen Keuangan</h2>
                <p className="text-xs text-secondary">
                  Total saldo kas: <strong className="text-primary">{formatRupiah(totalBalance)}</strong>
                </p>
              </div>
            </div>
            <Link
              href="/admin/keuangan"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
            >
              <span>Kelola Kas</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-outline-variant/25 border-t border-outline-variant/25">
            {recentTransactions.map((trx) => (
              <div key={trx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-on-surface truncate">{trx.description}</p>
                  <p className="text-xs text-secondary">
                    {trx.category} ({formatShortDate(trx.transactionDate)})
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    trx.type === "IN" ? "text-emerald-800" : "text-red-700"
                  }`}
                >
                  {trx.type === "IN" ? "+" : "-"} {formatRupiah(trx.amount)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick Access to Existing Admin Modules */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-secondary">
          Modul Administrasi Lainnya
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              href: "/admin/kartu-jemaat",
              title: "Kartu Jemaat",
              desc: "Tinjau pengajuan kartu anggota baru.",
              Icon: CreditCard,
            },
            {
              href: "/admin/jadwal-ibadah",
              title: "Jadwal Ibadah",
              desc: "Atur jam ibadah dan pembicara mingguan.",
              Icon: CalendarDays,
            },
            {
              href: "/admin/warta",
              title: "Warta Jemaat",
              desc: "Unggah buletin PDF mingguan jemaat.",
              Icon: FileText,
            },
            {
              href: "/admin/saat-teduh",
              title: "Saat Teduh",
              desc: "Kelola renungan harian untuk jemaat.",
              Icon: BookOpen,
            },
          ].map(({ href, title, desc, Icon }) => (
            <Link
              key={href}
              href={href}
              className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-5 hover:bg-surface-container-low transition-colors space-y-2"
            >
              <Icon className="w-5 h-5 text-secondary" />
              <p className="font-serif text-lg text-primary">{title}</p>
              <p className="text-xs text-secondary">{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
