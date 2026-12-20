"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, MapPin } from "lucide-react";
import Badge from "@/components/ui/atoms/Badge";
import EmptyState from "@/components/ui/atoms/EmptyState";
import { CHURCH, WEEKLY_SERVICES } from "@/lib/churchInfo";
import { categoryBadgeVariant } from "@/lib/worshipCategoryStyle";
import type { WorshipCategory, WorshipSchedule } from "@/types";
import ScheduleCard from "./ScheduleCard";

const CATEGORIES: ("ALL" | WorshipCategory)[] = [
  "ALL",
  "Ibadah Raya",
  "Youth & Pemuda",
  "Anak & Keluarga",
  "Doa & Puasa",
];

export default function ScheduleCategorySection({
  schedules,
  initialCategory = "ALL",
}: {
  schedules: WorshipSchedule[];
  /** Kategori yang aktif saat halaman dibuka (mis. dari tautan `/ibadah?kategori=...`). */
  initialCategory?: "ALL" | WorshipCategory;
}) {
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | WorshipCategory>(initialCategory);

  const filtered = useMemo(() => {
    const sorted = [...schedules].sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
    );
    if (selectedCategory === "ALL") return sorted;
    return sorted.filter((s) => (s.category || "Ibadah Raya") === selectedCategory);
  }, [schedules, selectedCategory]);

  // Kategori tanpa jadwal bertanggal tetap menampilkan jadwal rutin mingguannya (bukan kosong).
  const routineItems =
    selectedCategory === "ALL" ? [] : WEEKLY_SERVICES.filter((w) => w.category === selectedCategory);

  return (
    <section id="jadwal-ibadah" className="w-full bg-surface-container-low py-14 md:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
              JADWAL IBADAH MINGGUAN
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-primary font-normal">
              Jadwal Ibadah per Kategori
            </h2>
            <p className="text-sm text-secondary max-w-xl">
              Pilih kategori pelayanan untuk melihat jadwal ibadah terdekat beserta lokasi dan
              pembicara minggu ini.
            </p>
          </div>

          <Link
            href="/ibadah"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold uppercase tracking-widest text-primary hover:text-secondary shrink-0"
          >
            <span>Lihat Semua Ibadah</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-lowest border border-outline-variant/50 text-secondary hover:bg-surface-container"
                }`}
              >
                {cat === "ALL" ? "Semua Kategori" : cat}
              </button>
            );
          })}
        </div>

        {/* Cards Grid or Empty State */}
        {filtered.length === 0 && routineItems.length > 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-secondary">
              Jadwal bertanggal untuk kategori ini belum diumumkan. Berikut jadwal rutin mingguan:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {routineItems.map((w) => (
                <article
                  key={w.label}
                  className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-6 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <Badge variant={categoryBadgeVariant(w.category)}>{w.category}</Badge>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Clock className="w-3.5 h-3.5 text-secondary" />
                      {w.time} WIB
                    </span>
                  </div>
                  <h3 className="font-serif text-xl text-primary leading-snug">{w.label}</h3>
                  <p className="inline-flex items-center gap-1.5 text-xs text-secondary">
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    <span>Setiap hari {w.day}</span>
                  </p>
                  <p className="flex items-start gap-2 text-xs text-secondary pt-3 border-t border-outline-variant/25">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                    <span className="text-on-surface font-medium">{CHURCH.address}</span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="w-5 h-5" />}
            title="Belum ada jadwal pada kategori ini"
            description="Jadwal ibadah untuk kategori yang dipilih belum tersedia. Silakan pilih kategori lainnya."
            action={
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
              >
                Tampilkan Semua
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <ScheduleCard key={item.id} schedule={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
