import WartaPortal from "@/components/public/warta/WartaPortal";
import { listBulletins } from "@/services/bulletinService";

export const dynamic = "force-dynamic";

export default async function WartaPage() {
  const { items } = await listBulletins({ page: 1, pageSize: 50, q: undefined });
  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <section className="w-full bg-primary text-on-primary py-10 md:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary-fixed">
            WARTA JEMAAT &amp; ARSIP PDF
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal">
            Warta Mingguan JCB Permata
          </h1>
          <p className="text-sm sm:text-base text-on-primary-container max-w-2xl font-light">
            Baca pengumuman resmi gereja, jadwal pelayanan, dan kegiatan jemaat langsung melalui
            penampil PDF atau unduh untuk dibaca offline.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="w-full bg-surface py-8 md:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <WartaPortal bulletins={items} />
        </div>
      </section>
    </div>
  );
}
