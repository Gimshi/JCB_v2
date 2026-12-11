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
    rejectReason: "Data tidak lengkap / terindikasi duplikat.",
    submittedAt: "2026-12-02",
  },
];

export const MOCK_WORSHIP_SCHEDULES: WorshipSchedule[] = [
  { id: "ws-1", date: "2026-12-13", time: "08:00", location: "Aula Utama JCB", speaker: "Pdt. Samuel Wijaya" },
  { id: "ws-2", date: "2026-12-13", time: "17:00", location: "Aula Utama JCB", speaker: "Ps. Rebecca Tan" },
  { id: "ws-3", date: "2026-12-20", time: "08:00", location: "Aula Utama JCB", speaker: "Pdt. Samuel Wijaya" },
];

export const MOCK_BULLETINS: Bulletin[] = [
  { id: "bl-1", title: "Warta Jemaat Minggu 2 Desember 2026", publishedAt: "2026-12-06", fileName: "warta-2026-12-06.pdf", fileSizeKb: 842 },
  { id: "bl-2", title: "Warta Jemaat Minggu 1 Desember 2026", publishedAt: "2026-11-29", fileName: "warta-2026-11-29.pdf", fileSizeKb: 790 },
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
