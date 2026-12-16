import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, CreditCard, FileText, HandHeart, Plus } from "lucide-react";
import InstantActions from "@/components/admin/dashboard/InstantActions";
import { requireSession } from "@/lib/auth";
import { getDashboardSummary } from "@/services/dashboardService";
import { formatIndonesianDate } from "@/utils/date";

export const dynamic = "force-dynamic";

interface MenuCard {
  href: string;
  title: string;
  Icon: typeof CalendarDays;
  metric: number;
  metricLabel: string;
  detail: string;
  badge?: string;
}

export default async function AdminDashboardPage() {
  const session = await requireSession();
  const personal = session.role === "SUPER_ADMIN";
  const s = await getDashboardSummary(personal);

  const cards: MenuCard[] = [
    {
      href: "/admin/jadwal-ibadah",
      title: "Jadwal Ibadah",
      Icon: CalendarDays,
      metric: s.schedules.upcoming,
      metricLabel: "jadwal mendatang",
      detail: s.schedules.next ? `Berikutnya: ${s.schedules.next.title} · ${formatIndonesianDate(s.schedules.next.startsAt)}` : "Belum ada jadwal mendatang.",
    },
    {
      href: "/admin/warta",
      title: "Warta Jemaat",
      Icon: FileText,
      metric: s.bulletins.total,
      metricLabel: "warta tersimpan",
      detail: s.bulletins.latest ? `Terbaru: ${s.bulletins.latest.title}` : "Belum ada warta diunggah.",
    },
    {
      href: "/admin/saat-teduh",
      title: "Saat Teduh",
      Icon: BookOpen,
      metric: s.devotionals.published,
      metricLabel: "renungan terbit",
      detail: s.devotionals.draft > 0 ? `${s.devotionals.draft} draft belum diterbitkan.` : "Semua renungan sudah terbit.",
      badge: s.devotionals.draft > 0 ? `${s.devotionals.draft} draft` : undefined,
    },
  ];
  if (personal) {
    cards.unshift(
      {
        href: "/admin/kartu-jemaat",
        title: "Kartu Jemaat",
        Icon: CreditCard,
        metric: s.members.pending,
        metricLabel: "menunggu persetujuan",
        detail: `${s.members.approved} kartu sudah diterbitkan.`,
        badge: s.members.pending > 0 ? "Perlu tindakan" : undefined,
      },
      {
        href: "/admin/pelayanan",
        title: "Pendaftar Pelayanan",
        Icon: HandHeart,
        metric: s.applications.fresh,
        metricLabel: "pendaftar baru",
        detail: s.applications.fresh > 0 ? "Segera hubungi calon pelayan." : "Tidak ada pendaftar baru.",
        badge: s.applications.fresh > 0 ? "Perlu tindakan" : undefined,
      },
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">MANAJEMEN GEREJA</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Ringkasan Dashboard</h1>
        <p className="text-xs text-secondary mt-1">Selamat datang, {session.name}. Atur setiap menu langsung dari sini.</p>
      </div>

      <section aria-label="Menu" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map(({ href, title, Icon, metric, metricLabel, detail, badge }) => (
          <div key={href} className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                  <Icon className="w-4 h-4" /> {title}
                </span>
                {badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-primary text-[10px] font-bold uppercase">{badge}</span>
                )}
              </div>
              <p className="font-serif text-4xl text-primary leading-none">
                {metric} <span className="font-sans text-xs font-medium text-secondary">{metricLabel}</span>
              </p>
              <p className="text-xs text-secondary line-clamp-2">{detail}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link href={href} className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary text-on-primary text-[11px] font-semibold uppercase tracking-wider">
                Kelola <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {href !== "/admin/kartu-jemaat" && href !== "/admin/pelayanan" && (
                <Link href={href} aria-label={`Tambah ${title}`} className="w-10 h-10 rounded-xl border border-outline-variant/50 flex items-center justify-center hover:bg-surface-container">
                  <Plus className="w-4 h-4 text-secondary" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </section>

      <section aria-label="Aksi instan" className="space-y-3">
        <h2 className="font-serif text-xl text-primary">Aksi Instan</h2>
        <InstantActions
          members={s.members.pendingItems}
          applications={s.applications.freshItems}
          drafts={s.devotionals.drafts}
          canManagePersonal={personal}
        />
      </section>
    </div>
  );
}
