"use client";

import { useMemo, useState } from "react";
import { FileText, Search } from "lucide-react";
import PdfReaderModal from "@/components/shared/PdfReaderModal";
import EmptyState from "@/components/ui/atoms/EmptyState";
import type { Bulletin } from "@/types";
import WartaArchiveList from "./WartaArchiveList";
import WartaHighlightCard from "./WartaHighlightCard";

export default function WartaPortal({ bulletins }: { bulletins: Bulletin[] }) {
  const [search, setSearch] = useState("");
  const [activeBulletin, setActiveBulletin] = useState<Bulletin | null>(null);

  const sorted = useMemo(
    () => [...bulletins].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [bulletins]
  );

  const latest = sorted[0] ?? null;
  const archive = useMemo(() => {
    const rest = sorted.slice(1);
    const q = search.trim().toLowerCase();
    if (!q) return rest;
    return sorted.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.fileName.toLowerCase().includes(q) ||
        (b.summary || "").toLowerCase().includes(q)
    );
  }, [sorted, search]);

  if (!latest) {
    return (
      <EmptyState
        icon={<FileText className="w-6 h-6" />}
        title="Belum ada Warta Jemaat"
        description="Warta mingguan belum tersedia saat ini. Silakan periksa kembali menjelang ibadah hari Minggu."
      />
    );
  }

  return (
    <div className="space-y-10">
      {/* Terbaru */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-primary">Edisi Terbaru</h2>
          <span className="text-xs text-secondary">{sorted.length} edisi tersedia</span>
        </div>
        <WartaHighlightCard bulletin={latest} onRead={setActiveBulletin} />
      </section>

      {/* Arsip */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/30 pb-4">
          <div>
            <h2 className="font-serif text-2xl text-primary">Arsip Warta</h2>
            <p className="text-xs text-secondary mt-0.5">
              Baca langsung di peramban atau unduh berkas PDF edisi sebelumnya.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau topik warta..."
              aria-label="Cari arsip warta"
              className="w-full rounded-xl border border-outline-variant/60 pl-10 pr-4 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
          </div>
        </div>

        <WartaArchiveList
          bulletins={archive}
          searchQuery={search}
          onResetSearch={() => setSearch("")}
          onRead={setActiveBulletin}
        />
      </section>

      <PdfReaderModal bulletin={activeBulletin} onClose={() => setActiveBulletin(null)} />
    </div>
  );
}
