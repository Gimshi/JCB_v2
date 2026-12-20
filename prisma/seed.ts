import { PrismaClient, PublishStatus, WorshipCategory } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { storage } from "../src/lib/storage";

const prisma = new PrismaClient();

function buildSamplePdf(title: string, subtitle: string): Uint8Array {
  const safeTitle = title.replace(/[()\\]/g, "");
  const safeSub = subtitle.replace(/[()\\]/g, "");
  const contentStream = [
    "BT",
    "/F1 18 Tf",
    "72 720 Td",
    `(${safeTitle}) Tj`,
    "/F1 12 Tf",
    "0 -28 Td",
    `(${safeSub}) Tj`,
    "ET",
  ].join("\n");

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${Buffer.byteLength(contentStream, "utf8")} >> stream\n${contentStream}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let body = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(body, "utf8"));
    body += `${obj}\n`;
  }

  const xrefStart = Buffer.byteLength(body, "utf8");
  body += `xref\n0 ${objects.length + 1}\n`;
  body += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    body += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return new TextEncoder().encode(body);
}

const wibYmd = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });

/**
 * Waktu (WIB) hari `dow` berikutnya (0=Minggu ... 6=Sabtu) pukul `hhmm`, selalu di masa depan,
 * supaya data contoh tidak kedaluwarsa dan jadwal publik tidak kosong.
 */
function nextWeekdayAt(dow: number, hhmm: string): Date {
  const now = new Date();
  const [y, m, d] = wibYmd.format(now).split("-").map(Number);
  const todayDow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const at = (extraDays: number) =>
    new Date(`${new Date(Date.UTC(y, m - 1, d + extraDays)).toISOString().slice(0, 10)}T${hhmm}:00+07:00`);
  const delta = (dow - todayDow + 7) % 7;
  const first = at(delta);
  return first > now ? first : at(delta + 7);
}

// Jam rutin sama dengan src/lib/churchInfo.ts (WEEKLY_SERVICES).
const SEED_SCHEDULES = [
  {
    title: "Ibadah Raya I",
    category: WorshipCategory.IBADAH_RAYA,
    startsAt: nextWeekdayAt(0, "07:30"),
    location: "Ruang Utama JCB Permata",
    speaker: "Pdt. Daniel Kristiawan",
  },
  {
    title: "Ibadah Raya II",
    category: WorshipCategory.IBADAH_RAYA,
    startsAt: nextWeekdayAt(0, "10:00"),
    location: "Ruang Utama JCB Permata",
    speaker: "Pdt. Daniel Kristiawan",
  },
  {
    title: "Youth & Pemuda Night",
    category: WorshipCategory.YOUTH_PEMUDA,
    startsAt: nextWeekdayAt(6, "17:00"),
    location: "Aula Lantai 2 JCB Permata",
    speaker: "Ev. Samuel Pratama",
  },
  {
    title: "Sekolah Minggu Anak & Keluarga",
    category: WorshipCategory.ANAK_KELUARGA,
    startsAt: nextWeekdayAt(0, "09:00"),
    location: "Ruang Anak JCB Permata",
    speaker: "Kak Ester Wijaya",
  },
  {
    title: "Doa & Puasa Tengah Minggu",
    category: WorshipCategory.DOA_PUASA,
    startsAt: nextWeekdayAt(3, "19:00"),
    location: "Kapel Doa JCB Permata",
    speaker: "Pdt. Hendra Gunawan",
  },
];

const SEED_BULLETINS = [
  {
    title: "Warta Jemaat Minggu II Desember 2026",
    summary: "Jadwal Ibadah Natal, pendaftaran baptisan gelombang I, dan jadwal komsel.",
    publishedAt: new Date("2026-12-13T00:00:00+07:00"),
    storageKey: "warta/seed-warta-2026-12-13.pdf",
    fileName: "warta-2026-12-13.pdf",
  },
  {
    title: "Warta Jemaat Minggu I Desember 2026",
    summary: "Persiapan panitia Natal, jadwal kelas penyerahan anak, dan aksi sosial.",
    publishedAt: new Date("2026-12-06T00:00:00+07:00"),
    storageKey: "warta/seed-warta-2026-12-06.pdf",
    fileName: "warta-2026-12-06.pdf",
  },
];

const SEED_DEVOTIONALS = [
  {
    title: "Tenang di Tengah Badai",
    date: new Date("2026-12-10T00:00:00.000Z"),
    verse: "Markus 4:39",
    content:
      "Ketika angin ribut menerjang, Yesus berkata, \"Diam! Tenanglah!\" Hari ini kita diingatkan bahwa Dia berkuasa atas setiap badai dalam hidup kita.",
    status: PublishStatus.PUBLISHED,
  },
  {
    title: "Bersyukur dalam Segala Hal",
    date: new Date("2026-12-09T00:00:00.000Z"),
    verse: "1 Tesalonika 5:18",
    content: "Bersyukur bukan karena keadaan selalu baik, tetapi karena Tuhan selalu baik.",
    status: PublishStatus.DRAFT,
  },
];

const SEED_CARD_TOKEN = "jcb_seed_card_token_2026_12_01_daniel_kristiawan_01";

async function main() {
  const shouldReset = process.argv.includes("--reset");

  if (shouldReset) {
    await prisma.$transaction([
      prisma.worshipSchedule.deleteMany(),
      prisma.bulletin.deleteMany(),
      prisma.memberRegistration.deleteMany(),
      prisma.cardSequence.deleteMany(),
      prisma.devotional.deleteMany(),
      prisma.serviceApplication.deleteMany(),
    ]);
    for (const b of SEED_BULLETINS) {
      await storage.delete(b.storageKey);
    }
    console.log("[seed] Data lama di-reset.");
  }

  const scheduleCount = await prisma.worshipSchedule.count();
  if (scheduleCount === 0) {
    await prisma.worshipSchedule.createMany({ data: SEED_SCHEDULES });
    console.log(`[seed] ${SEED_SCHEDULES.length} jadwal ibadah ditambahkan.`);
  } else {
    console.log(`[seed] Jadwal ibadah dilewati (${scheduleCount} sudah ada).`);
  }

  const bulletinCount = await prisma.bulletin.count();
  if (bulletinCount === 0) {
    for (const item of SEED_BULLETINS) {
      const pdfBytes = buildSamplePdf(item.title, item.summary);
      await storage.put(item.storageKey, pdfBytes);
      await prisma.bulletin.create({
        data: {
          title: item.title,
          summary: item.summary,
          publishedAt: item.publishedAt,
          storageKey: item.storageKey,
          fileName: item.fileName,
          fileSize: pdfBytes.byteLength,
          mimeType: "application/pdf",
        },
      });
    }
    console.log(`[seed] ${SEED_BULLETINS.length} warta PDF ditambahkan.`);
  } else {
    console.log(`[seed] Warta PDF dilewati (${bulletinCount} sudah ada).`);
  }

  const memberCount = await prisma.memberRegistration.count();
  if (memberCount === 0) {
    await prisma.$transaction(async (tx) => {
      await tx.cardSequence.upsert({
        where: { period: "2026-12" },
        create: { period: "2026-12", lastNumber: 1 },
        update: { lastNumber: 1 },
      });

      await tx.memberRegistration.createMany({
        data: [
          {
            fullName: "Yohanes Budi Santoso",
            birthDate: new Date("1995-03-14T00:00:00.000Z"),
            residence: "Jl. Raya Darmo No. 12, Surabaya",
            waNumber: "6281234567890",
            status: "PENDING",
          },
          {
            fullName: "Maria Magdalena Putri",
            birthDate: new Date("2001-08-02T00:00:00.000Z"),
            residence: "Jl. Ijen No. 5, Malang",
            waNumber: "6282198765432",
            status: "PENDING",
          },
          {
            fullName: "Daniel Kristiawan",
            birthDate: new Date("1988-11-23T00:00:00.000Z"),
            residence: "Perum Citra Land Blok C-7, Surabaya",
            waNumber: "6285611223344",
            status: "APPROVED",
            cardNumber: "2026-12-01",
            cardToken: SEED_CARD_TOKEN,
            approvedAt: new Date("2026-12-10T09:00:00+07:00"),
          },
          {
            fullName: "Andi Wijaya",
            birthDate: new Date("1999-01-15T00:00:00.000Z"),
            residence: "Jl. Contoh No. 1",
            waNumber: "6281112223334",
            status: "REJECTED",
            rejectReason: "Alamat domisili belum lengkap.",
          },
        ],
      });
    });
    console.log("[seed] 4 data kartu jemaat + sequence 2026-12 (01) ditambahkan.");
  } else {
    console.log(`[seed] Kartu jemaat dilewati (${memberCount} sudah ada).`);
  }

  const devotionalCount = await prisma.devotional.count();
  if (devotionalCount === 0) {
    await prisma.devotional.createMany({ data: SEED_DEVOTIONALS });
    console.log(`[seed] ${SEED_DEVOTIONALS.length} renungan harian ditambahkan.`);
  } else {
    console.log(`[seed] Renungan harian dilewati (${devotionalCount} sudah ada).`);
  }

  const applicationCount = await prisma.serviceApplication.count();
  if (applicationCount === 0) {
    await prisma.serviceApplication.createMany({
      data: [
        {
          fullName: "Samuel Hartono",
          waNumber: "6281355577788",
          email: "samuel@example.com",
          department: "worship",
          cgName: "CG Pemuda Darmo",
        },
        {
          fullName: "Grace Natalia",
          waNumber: "6285733344455",
          email: "grace@example.com",
          department: "kids",
          status: "CONTACTED",
        },
      ],
    });
    console.log("[seed] 2 pendaftaran pelayanan ditambahkan.");
  } else {
    console.log(`[seed] Pendaftaran pelayanan dilewati (${applicationCount} sudah ada).`);
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@jcbpermata.org";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "AdminJcb123!";
  await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      name: "Admin JCB Permata",
      passwordHash: hashPassword(adminPassword),
    },
    // Seeder adalah sumber kebenaran akun awal: nama dan password selalu disinkronkan.
    update: {
      name: "Admin JCB Permata",
      passwordHash: hashPassword(adminPassword),
    },
  });
  console.log(`[seed] Akun admin disinkronkan: ${adminEmail}.`);
}

main()
  .catch((err) => {
    console.error("[seed] Gagal menjalankan seeder:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
