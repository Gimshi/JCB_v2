"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, ChevronDown, MapPin, Tag } from "lucide-react";
import type { WorshipSchedule } from "@/types";
import { formatIndonesianDate } from "@/utils/date";

const ALL = "ALL";

/** Pemilih jadwal ibadah: seluruh pilihan berasal dari jadwal di database. */
export function ServiceSelector({ schedules }: { schedules: WorshipSchedule[] }) {
  const categories = useMemo(
    () => Array.from(new Set(schedules.map((s) => s.category || "Ibadah Raya"))),
    [schedules],
  );
  const [category, setCategory] = useState<string>(ALL);
  const [scheduleId, setScheduleId] = useState<string>("");

  const options = useMemo(
    () =>
      schedules
        .filter((s) => category === ALL || (s.category || "Ibadah Raya") === category)
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)),
    [schedules, category],
  );
  const selected = options.find((o) => o.id === scheduleId) ?? options[0];
  const selectClass =
    "w-full appearance-none bg-transparent text-sm font-medium text-primary focus:outline-none cursor-pointer pr-6";
  const labelClass = "block text-[11px] font-semibold uppercase tracking-widest text-secondary mb-1";

  return (
    <div className="relative z-30 max-w-6xl mx-auto px-6 -mb-12" id="reservasi">
      <div className="bg-surface-container-lowest text-on-surface rounded-2xl shadow-xl p-4 md:p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border border-outline-variant/30">
        <div className="flex-1 px-4 py-2 hover:bg-surface-container-low transition-colors rounded-xl">
          <label htmlFor="sel-kategori" className={labelClass}>KATEGORI IBADAH</label>
          <div className="relative flex items-center">
            <select
              id="sel-kategori"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setScheduleId("");
              }}
              className={selectClass}
            >
              <option value={ALL}>Semua Kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-secondary absolute right-0 pointer-events-none" />
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-surface-container-high"></div>

        <div className="flex-1 px-4 py-2 hover:bg-surface-container-low transition-colors rounded-xl">
          <label htmlFor="sel-jadwal" className={labelClass}>JADWAL TERDEKAT</label>
          <div className="relative flex items-center">
            <select
              id="sel-jadwal"
              value={selected?.id ?? ""}
              onChange={(e) => setScheduleId(e.target.value)}
              disabled={options.length === 0}
              className={selectClass}
            >
              {options.length === 0 && <option value="">Belum ada jadwal</option>}
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {formatIndonesianDate(o.date)} • {o.time} WIB — {o.title || "Ibadah"}
                </option>
              ))}
            </select>
            <Calendar className="w-4 h-4 text-secondary absolute right-0 pointer-events-none" />
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-surface-container-high"></div>

        <div className="flex-1 px-4 py-2 rounded-xl min-w-0" aria-live="polite">
          <span className={labelClass}>LOKASI &amp; PEMBICARA</span>
          {selected ? (
            <div className="space-y-0.5 text-xs text-primary">
              <p className="flex items-center gap-1.5 truncate"><MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />{selected.location}</p>
              <p className="flex items-center gap-1.5 truncate"><Tag className="w-3.5 h-3.5 text-secondary shrink-0" />{selected.speaker}</p>
            </div>
          ) : (
            <p className="text-sm text-secondary">—</p>
          )}
        </div>

        <div className="md:pl-2">
          <Link
            href="/ibadah#jadwal-ibadah"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-primary text-on-primary text-xs font-semibold uppercase tracking-widest transition-transform hover:-translate-y-0.5 shadow-md"
          >
            <span>Lihat Semua Jadwal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
