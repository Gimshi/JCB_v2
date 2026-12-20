import Link from "next/link";

export default function KartuNotFound() {
  return (
    <section className="w-full bg-surface py-12 md:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-xl rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-6 sm:p-8 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            KARTU JEMAAT
          </span>
          <h1 className="font-serif text-3xl text-primary leading-tight">
            Kartu jemaat tidak ditemukan
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Tautan kartu ini tidak berlaku atau belum disetujui pengurus. Periksa kembali tautan
            yang dikirim lewat WhatsApp, atau ajukan pendaftaran kartu jemaat terlebih dahulu.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/kartu-jemaat"
              className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors"
            >
              Daftar Kartu Jemaat
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold uppercase tracking-wider text-primary hover:bg-surface-container"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
