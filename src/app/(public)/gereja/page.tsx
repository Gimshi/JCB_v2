import Link from "next/link";
import { CheckCircle2, Users, Shield, Heart, Compass, ArrowRight, CalendarDays, HandHeart, Sprout } from "lucide-react";
import { CHURCH, WEEKLY_SERVICES } from "@/lib/churchInfo";

const SUNDAY_TIMES = WEEKLY_SERVICES.filter((s) => s.category === "Ibadah Raya")
  .map((s) => s.time)
  .join(" & ");
const youth = WEEKLY_SERVICES.find((s) => s.category === "Youth & Pemuda");
const prayer = WEEKLY_SERVICES.find((s) => s.category === "Doa & Puasa");

const ABOUT_CARDS = [
  {
    icon: CalendarDays,
    title: "Beribadah Bersama",
    desc: "Ibadah Raya setiap Minggu, ibadah Youth & Pemuda, Sekolah Minggu Anak, serta Doa & Puasa tengah minggu.",
    href: "/ibadah",
    cta: "Lihat Jadwal Ibadah",
  },
  {
    icon: Sprout,
    title: "Bertumbuh dalam Komunitas",
    desc: "Bersekutu dalam kelompok sel untuk saling mendoakan, menguatkan, dan bertumbuh dalam firman Tuhan.",
    href: "/pelayanan",
    cta: "Kenali Pelayanan",
  },
  {
    icon: HandHeart,
    title: "Melayani dengan Talenta",
    desc: "Setiap jemaat diundang melayani sesuai karunia, dari pujian, multimedia, penyambutan, hingga pendampingan.",
    href: "/pelayanan#form-daftar",
    cta: "Daftar Melayani",
  },
];

const VALUES = [
  {
    icon: Heart,
    num: "01",
    title: "Kasih yang Tulus",
    desc: "Mengasihi Allah tanpa syarat dan mengasihi sesama manusia seperti diri sendiri.",
  },
  {
    icon: Shield,
    num: "02",
    title: "Kekudusan Hidup",
    desc: "Menjaga integritas rohani, kejujuran hati nurani, dan kemurnian motivasi.",
  },
  {
    icon: Users,
    num: "03",
    title: "Kerendahan Hati",
    desc: "Menghormati orang lain lebih dari diri sendiri dan selalu mengandalkan anugerah Allah.",
  },
  {
    icon: Compass,
    num: "04",
    title: "Ketaatan pada Firman",
    desc: "Tunduk setia kepada kehendak Firman Tuhan dalam keputusan dan kehidupan sehari-hari.",
  },
  {
    icon: CheckCircle2,
    num: "05",
    title: "Kesatuan Tubuh",
    desc: "Berjalan sehati, sepikir, dan satu tujuan sebagai satu keluarga rohani.",
  },
];

export default function GerejaPage() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-8 sm:pt-12 pb-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-primary shadow-xl">
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-between text-on-primary">
            <div>
              <div className="inline-flex items-center gap-2 mb-6">
                <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-fixed">
                  PROFIL GEREJA KASIH ANUGERAH JCB PERMATA
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-on-primary leading-tight font-normal mb-6">
                Gereja yang Hidup, Bertumbuh dalam Firman &amp; Kasih.
              </h1>
              <p className="text-base sm:text-lg text-on-primary-container max-w-xl mb-10 leading-relaxed font-light">
                Kami adalah keluarga rohani di Cakung / Bekasi yang rindu bertumbuh bersama dalam
                firman Tuhan, doa, dan saling melayani. Siapa pun Anda, dari anak-anak hingga
                lansia, Anda diterima di sini.
              </p>
              <div className="flex flex-wrap items-center gap-4 mb-12">
                <Link
                  href="/ibadah"
                  className="inline-flex items-center justify-center px-7 py-3 min-h-[44px] rounded-full bg-surface text-primary text-xs font-semibold uppercase tracking-widest hover:bg-secondary-fixed transition-all duration-300 shadow-md"
                >
                  Lihat Jadwal Ibadah
                </Link>
                <a
                  href="#temui-kami"
                  className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-surface/10 text-on-primary text-xs font-semibold uppercase tracking-widest hover:bg-surface/20 transition-all duration-300"
                >
                  Temui Kami
                </a>
              </div>
            </div>

            {/* Jadwal rutin: sumber sama dengan footer & beranda */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/10">
              <div>
                <span className="font-serif text-2xl text-secondary-fixed block">{SUNDAY_TIMES}</span>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-on-primary-container">
                  Ibadah Raya Minggu (WIB)
                </span>
              </div>
              {youth && (
                <div>
                  <span className="font-serif text-2xl text-secondary-fixed block">
                    {youth.day} {youth.time}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-on-primary-container">
                    Youth &amp; Remaja (WIB)
                  </span>
                </div>
              )}
              {prayer && (
                <div>
                  <span className="font-serif text-2xl text-secondary-fixed block">
                    {prayer.day} {prayer.time}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-on-primary-container">
                    Doa &amp; Puasa (WIB)
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[380px] lg:min-h-full">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDQokplrWpyeMXKgkQPQ0pET0sSTL-ffTIVEqhFF2PhxEbebkp6Ra8tvsbni_Wj1EBjUyuVIf3r0bQU1xNQtNxS1mIBoKdSTKGKoZcnjRDlHkEJEqBrAu6gVO0rojRtuwUE09xZulBf9N8amI6wp1p77_fn3AbfmWF8Y83SNozv66PxL-2m4y9RXY-fDM0vJ5ZqquEuuXzguBdtcmQy76Ou5VTGlL5nhFcJaSD7PzlS0HE-WQ6j09M"
              alt="Ruang ibadah gereja"
              className="w-full h-full object-cover absolute inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-surface backdrop-blur-md shadow-lg text-primary">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
                LOKASI IBADAH
              </p>
              <p className="font-serif text-lg font-medium">{CHURCH.name}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">{CHURCH.address}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Navigasi cepat halaman */}
      <section className="w-full max-w-3xl mx-auto px-4 relative z-20">
        <div className="bg-surface-container-lowest rounded-full p-2.5 shadow-xl flex items-center justify-between overflow-x-auto no-scrollbar gap-2 border border-outline-variant/30">
          <a
            href="#tentang"
            className="px-5 py-2.5 min-h-[44px] inline-flex items-center rounded-full text-xs font-semibold uppercase tracking-[0.12em] text-on-surface hover:bg-secondary-fixed transition-colors whitespace-nowrap"
          >
            Tentang Kami
          </a>
          <span className="w-1.5 h-1.5 rounded-full bg-outline-variant shrink-0"></span>
          <a
            href="#nilai"
            className="px-5 py-2.5 min-h-[44px] inline-flex items-center rounded-full text-xs font-semibold uppercase tracking-[0.12em] text-on-surface hover:bg-secondary-fixed transition-colors whitespace-nowrap"
          >
            Nilai-Nilai Kami
          </a>
          <span className="w-1.5 h-1.5 rounded-full bg-outline-variant shrink-0"></span>
          <a
            href="#bergabung"
            className="px-5 py-2.5 min-h-[44px] inline-flex items-center rounded-full text-xs font-semibold uppercase tracking-[0.12em] text-on-surface hover:bg-secondary-fixed transition-colors whitespace-nowrap"
          >
            Bergabung
          </a>
        </div>
      </section>

      {/* Tentang Kami */}
      <section id="tentang" className="scroll-mt-24 w-full bg-surface py-12 md:py-16 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-secondary">
              TENTANG KAMI
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-primary font-normal">
              Rumah Rohani untuk Seluruh Keluarga
            </h2>
            <p className="text-sm sm:text-base text-secondary max-w-2xl mx-auto leading-relaxed">
              {CHURCH.name} hadir untuk menjadi tempat jemaat beribadah, bersekutu, dan mengalami
              kasih anugerah Tuhan bersama.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ABOUT_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-surface-container-lowest p-6 sm:p-8 rounded-2xl border border-outline-variant/30 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-serif text-xl text-primary">{card.title}</h3>
                    <p className="text-sm text-secondary leading-relaxed">{card.desc}</p>
                  </div>
                  <Link
                    href={card.href}
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold uppercase tracking-widest text-primary hover:text-secondary"
                  >
                    {card.cta} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Nilai-nilai */}
      <section id="nilai" className="scroll-mt-24 w-full bg-surface-container-low py-12 md:py-16 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-secondary">
              IDENTITAS KAMI
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-primary font-normal">
              Nilai-Nilai yang Kami Hidupi
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.num}
                  className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-serif text-secondary">{v.num}</span>
                      <Icon className="w-5 h-5 text-secondary" />
                    </div>
                    <h3 className="font-serif text-lg text-primary">{v.title}</h3>
                    <p className="text-sm text-secondary leading-relaxed">{v.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ajakan bergabung */}
      <section id="bergabung" className="scroll-mt-24 w-full bg-surface py-12 md:py-16 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto rounded-3xl overflow-hidden bg-primary text-on-primary p-8 sm:p-12 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-secondary-fixed">
                BERGABUNG BERSAMA KAMI
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-on-primary">
                Datang, Beribadah, dan Bertumbuh Bersama
              </h2>
              <p className="text-sm sm:text-base text-on-primary-container leading-relaxed font-light">
                Kami menyambut Anda dan keluarga. Lihat jadwal ibadah terdekat, ajukan Kartu
                Jemaat digital, atau daftarkan diri untuk melayani.
              </p>
            </div>
            <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col gap-3">
              <Link
                href="/ibadah"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-surface text-primary text-xs font-semibold uppercase tracking-widest hover:bg-secondary-fixed transition-colors"
              >
                Ibadah Bersama Kami <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/kartu-jemaat"
                className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-surface/10 text-on-primary text-xs font-semibold uppercase tracking-widest hover:bg-surface/20 transition-colors"
              >
                Daftar Kartu Jemaat
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
