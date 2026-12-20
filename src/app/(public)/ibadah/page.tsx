import ScheduleCategorySection from "@/components/public/jadwal/ScheduleCategorySection";
import { listSchedules } from "@/services/worshipService";
import { CHURCH } from "@/lib/churchInfo";
import type { WorshipCategory, WorshipSchedule } from "@/types";
import { MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

const CATEGORY_VALUES: WorshipCategory[] = ["Ibadah Raya", "Youth & Pemuda", "Anak & Keluarga", "Doa & Puasa"];

type Props = {
  searchParams: Promise<{ kategori?: string | string[] }>;
};

export default async function IbadahPage({ searchParams }: Props) {
  const { kategori } = await searchParams;
  const requested = Array.isArray(kategori) ? kategori[0] : kategori;
  const initialCategory = CATEGORY_VALUES.find((c) => c === requested) ?? "ALL";

  const rows = await listSchedules({ all: "0", limit: 100 });
  const schedules: WorshipSchedule[] = rows.map((row) => ({
    ...row,
    category: row.category as WorshipCategory,
  }));
  const categoryCount = new Set(schedules.map((x) => x.category)).size;

  return (
    <div className="flex flex-col w-full">
      {/* 1. Split-Screen Hero */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Deep Charcoal Editorial Card */}
          <div className="lg:col-span-6 bg-primary-container text-on-primary rounded-2xl p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden shadow-xl border border-white/10">
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary-fixed">
                  IBADAH JEMAAT
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-on-primary tracking-tight leading-tight">
                Hadirat Tuhan yang <span className="italic text-secondary-fixed">Mengubahkan</span> Hidup.
              </h1>
              <p className="text-base sm:text-lg text-inverse-on-surface/85 max-w-xl font-light leading-relaxed">
                Perjumpaan kudus yang menyalakan iman, memulihkan keluarga, dan meneguhkan panggilan hidup melalui pujian yang intim, firman yang hidup, serta persekutuan jemaat.
              </p>
              <div className="pt-4 flex flex-wrap items-center gap-4">
                <a
                  href="#jadwal-ibadah"
                  className="px-6 py-3.5 rounded-full bg-surface text-primary text-xs font-semibold uppercase tracking-[0.14em] hover:bg-surface-variant transition-all duration-300 shadow-md"
                >
                  Lihat Jadwal Ibadah Minggu
                </a>
                <a
                  href="#temui-kami"
                  className="px-6 py-3.5 rounded-full bg-transparent text-on-primary text-xs font-semibold uppercase tracking-[0.14em] border border-white/20 hover:bg-white/10 transition-colors inline-flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  Temui Kami
                </a>
              </div>
            </div>

            {/* Key Stats Bar (dari data jadwal) */}
            <div className="pt-10 mt-8 border-t border-white/15 grid grid-cols-2 gap-4 relative z-10">
              <div>
                <div className="font-serif text-3xl text-on-primary">{schedules.length}</div>
                <div className="text-xs font-semibold uppercase text-on-primary-container tracking-wider mt-1">
                  Jadwal Mendatang
                </div>
              </div>
              <div>
                <div className="font-serif text-3xl text-on-primary">{categoryCount}</div>
                <div className="text-xs font-semibold uppercase text-on-primary-container tracking-wider mt-1">
                  Kategori Ibadah
                </div>
              </div>
            </div>
          </div>

          {/* Right: Architectural Sanctuary Portrait */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative w-full h-full min-h-[460px] rounded-2xl overflow-hidden shadow-lg group bg-surface-container-highest/10">
              <img
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                alt="Ruang ibadah gereja"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-5O0SU4LWSQptOb2ya1GFInkY-vjaxabIs7KSiqW4qQeG05ul14hNI32F7Xn9K2zvAPG1xLIqPU3yjH87EtUP2qv_cMjiOMy_aW1I_zEUyQV4vhiKTQit4bNVy9A49ZAKWqWzYZyZY8Ey8yJnefn15axRBOBV-E-GvfRqLgDRWoVemf8Qee3iOVa5v1QKl8Vfxgav-zsTh0ZD9h31u8SZ_EcbpJubhJH9sDCt_A5Y_lHi3vW_vDg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent"></div>
              <div className="absolute top-6 left-6 px-4 py-2 rounded-full bg-surface/90 backdrop-blur-md shadow-sm">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-on-surface">
                  RUANG IBADAH
                </span>
              </div>
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-on-primary">
                <div>
                  <p className="font-serif text-xl sm:text-2xl font-normal">
                    {CHURCH.name}
                  </p>
                  <p className="text-xs text-surface-variant/90 tracking-wide mt-0.5">
                    {CHURCH.address}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Jadwal Ibadah (data dari database) */}
      <ScheduleCategorySection schedules={schedules} initialCategory={initialCategory} />
    </div>
  );
}
