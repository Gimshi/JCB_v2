import type { Bulletin, Devotional, MemberCardRequest, WorshipSchedule } from "@/types";

export const MOCK_MEMBER_REQUESTS: MemberCardRequest[] = [
  {
    id: "mcr-1",
    fullName: "Yohanes Budi Santoso",
    birthPlace: "Surabaya",
    birthDate: "1995-03-14",
    phone: "081234567890",
    address: "Jl. Raya Darmo No. 12, Surabaya",
    status: "PENDING",
    submittedAt: "2026-12-09",
  },
  {
    id: "mcr-2",
    fullName: "Maria Magdalena Putri",
    birthPlace: "Malang",
    birthDate: "2001-08-02",
    phone: "082198765432",
    address: "Jl. Ijen No. 5, Malang",
    status: "PENDING",
    submittedAt: "2026-12-10",
  },
  {
    id: "mcr-3",
    fullName: "Daniel Kristiawan",
    birthPlace: "Sidoarjo",
    birthDate: "1988-11-23",
    phone: "085611223344",
    address: "Perum Citra Land Blok C-7, Surabaya",
    status: "APPROVED",
    cardNumber: "JCB-2026-00001",
    submittedAt: "2026-12-01",
  },
  {
    id: "mcr-4",
    fullName: "Test Duplikat",
    birthPlace: "-",
    birthDate: "2000-01-01",
    phone: "080000000000",
    address: "-",
    status: "REJECTED",
    rejectReason: "Data tidak lengkap atau terindikasi duplikat.",
    submittedAt: "2026-12-02",
  },
];

export const MOCK_WORSHIP_SCHEDULES: WorshipSchedule[] = [
  {
    id: "ws-1",
    title: "Kebaktian Umum 1 (Pagi)",
    category: "Ibadah Raya",
    date: "2026-12-20",
    time: "08:00",
    location: "Aula Utama JCB Permata",
    speaker: "Pdt. Samuel Wijaya",
  },
  {
    id: "ws-2",
    title: "Kebaktian Umum 2 (Sore)",
    category: "Ibadah Raya",
    date: "2026-12-20",
    time: "17:00",
    location: "Aula Utama JCB Permata",
    speaker: "Ps. Rebecca Tan",
  },
  {
    id: "ws-3",
    title: "Youth Night Fellowship",
    category: "Youth & Pemuda",
    date: "2026-12-19",
    time: "18:30",
    location: "Ruang Youth Lt. 2",
    speaker: "Ev. Jonathan Pratama",
  },
  {
    id: "ws-4",
    title: "Sekolah Minggu & Kelas Tunas",
    category: "Anak & Keluarga",
    date: "2026-12-20",
    time: "09:30",
    location: "Ruang Anak Lt. 1",
    speaker: "Kak Ester & Tim Anak",
  },
  {
    id: "ws-5",
    title: "Menara Doa Fajar Bersama",
    category: "Doa & Puasa",
    date: "2026-12-23",
    time: "05:30",
    location: "Kapel Doa JCB Permata",
    speaker: "Pdt. Hendra Gunawan",
  },
];

export const MOCK_BULLETINS: Bulletin[] = [
  {
    id: "bl-1",
    title: "Warta Jemaat Minggu II Desember 2026",
    publishedAt: "2026-12-13",
    fileName: "warta-2026-12-13.pdf",
    fileSizeKb: 842,
    summary: "Jadwal Ibadah Natal, pendaftaran baptisan gelombang I, dan jadwal pelayanan komsel.",
  },
  {
    id: "bl-2",
    title: "Warta Jemaat Minggu I Desember 2026",
    publishedAt: "2026-12-06",
    fileName: "warta-2026-12-06.pdf",
    fileSizeKb: 790,
    summary: "Persiapan panitia Natal, jadwal kelas penyerahan anak, dan aksi donor darah.",
  },
  {
    id: "bl-3",
    title: "Warta Jemaat Akhir November 2026",
    publishedAt: "2026-11-29",
    fileName: "warta-2026-11-29.pdf",
    fileSizeKb: 715,
    summary: "Rangkuman ibadah syukur November, info kelas baptisan, dan jadwal doa syafaat.",
  },
];

export const MOCK_DEVOTIONALS: Devotional[] = [
  {
    id: "dv-1",
    title: "Tenang di Tengah Badai",
    date: "2026-12-10",
    verse: "Markus 4:39",
    content:
      "Ketika angin ribut menerjang, Yesus berkata, \"Diam! Tenanglah!\" Hari ini kita diingatkan bahwa Dia berkuasa atas setiap badai dalam hidup kita.",
    status: "PUBLISHED",
  },
  {
    id: "dv-2",
    title: "Bersyukur dalam Segala Hal",
    date: "2026-12-09",
    verse: "1 Tesalonika 5:18",
    content: "Bersyukur bukan karena keadaan selalu baik, tetapi karena Tuhan selalu baik.",
    status: "DRAFT",
  },
];
