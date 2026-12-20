import "../helpers/env";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import { prisma, resetDatabase } from "../helpers/db";
import { TEST_ADMIN_KEY } from "../helpers/env";
import { hasBuild, startServer, type TestServer } from "../helpers/server";

/**
 * Smoke test UI di level HTTP: menjalankan `next start` sungguhan terhadap DB/storage test,
 * lalu memeriksa HTML hasil render server. Tidak menguji viewport nyata; untuk itu lihat tests/browser/.
 * Syarat: sudah `npm run build`.
 */
const built = hasBuild();

let server: TestServer | undefined;
let base = "";
let cardToken = "";

const html = async (p: string, init?: RequestInit) => {
  const res = await fetch(`${base}${p}`, { redirect: "manual", ...init });
  return { res, text: await res.text() };
};

describe("[T-UI-01] antarmuka aplikasi (smoke, HTTP)", { skip: !built && "belum ada build; jalankan `npm run build`" }, () => {
  before(async () => {
    await resetDatabase();
    await prisma.worshipSchedule.createMany({
      data: [
        { title: "Ibadah Raya Uji", category: "IBADAH_RAYA", startsAt: new Date("2099-01-10T02:00:00Z"), location: "Ruang Utama Uji", speaker: "Pdt. Penguji" },
        { title: "Youth Night Uji", category: "YOUTH_PEMUDA", startsAt: new Date("2099-01-11T11:00:00Z"), location: "Aula Uji", speaker: "Kak Penguji" },
      ],
    });
    await prisma.bulletin.create({
      data: { title: "Warta Uji Desember", summary: "Ringkasan uji", publishedAt: new Date("2026-12-13T00:00:00Z"), storageKey: "warta/uji.pdf", fileName: "uji.pdf", fileSize: 10 },
    });
    cardToken = "tokenUjiAcak0123456789abcdefghijklmnopqrstuv";
    await prisma.memberRegistration.create({
      data: {
        fullName: "Jemaat Uji Kartu", birthDate: new Date("1990-01-01T00:00:00Z"), residence: "Jl. Uji 1",
        waNumber: "6281999888777", status: "APPROVED", cardNumber: "2026-12-01", cardToken, approvedAt: new Date(),
      },
    });

    server = await startServer();
    base = server.base;
  });

  after(async () => {
    server?.stop();
    await prisma.$disconnect();
  });

  describe("halaman publik dapat dibuka", () => {
    for (const p of ["/", "/gereja", "/ibadah", "/warta", "/pelayanan", "/kartu-jemaat", "/login"]) {
      test(`${p} → 200 dengan viewport meta dan bahasa id`, async () => {
        const { res, text } = await html(p);
        assert.equal(res.status, 200);
        assert.match(text, /<meta name="viewport" content="width=device-width/);
        assert.match(text, /<html[^>]*lang="id"/);
      });
    }

    test("halaman yang sudah dihapus (/acara, /memberi) dan rute asing: 404", async () => {
      for (const p of ["/acara", "/memberi", "/tidak-ada"]) assert.equal((await html(p)).res.status, 404, p);
    });
  });

  describe("navigasi", () => {
    test("navbar memuat tautan utama; tidak ada tautan ke area admin/acara/memberi di halaman publik", async () => {
      for (const p of ["/", "/ibadah", "/warta"]) {
        const { text } = await html(p);
        for (const href of ["/", "/gereja", "/ibadah", "/warta", "/pelayanan", "/kartu-jemaat"]) {
          assert.ok(text.includes(`href="${href}"`), `${p} tidak memuat tautan ${href}`);
        }
        for (const bad of ['href="/admin"', 'href="/acara"', 'href="/memberi"']) {
          assert.ok(!text.includes(bad), `${p} masih memuat ${bad}`);
        }
      }
    });

    test("tombol menu mobile ada dan hanya tampil di layar kecil (class lg:hidden); menu desktop disembunyikan di mobile", async () => {
      const { text } = await html("/");
      const burger = text.match(/<button[^>]*aria-label="Buka menu navigasi"[^>]*>/)?.[0] ?? "";
      assert.ok(burger.includes("lg:hidden"), "tombol menu mobile harus disembunyikan di layar lg ke atas");
      assert.match(text, /<nav aria-label="Navigasi utama" class="hidden lg:flex/);
    });

    test("logo resmi tampil di navbar", async () => {
      assert.match((await html("/")).text, /logo-jcb\.png/);
    });
  });

  describe("halaman jadwal", () => {
    test("beranda dan /ibadah menampilkan jadwal dari database beserta lokasi dan pembicara", async () => {
      for (const p of ["/", "/ibadah"]) {
        const { text } = await html(p);
        for (const s of ["Ibadah Raya Uji", "Youth Night Uji", "Ruang Utama Uji", "Pdt. Penguji"]) {
          assert.ok(text.includes(s), `${p} tidak menampilkan "${s}"`);
        }
      }
    });

    test("filter kategori tersedia", async () => {
      const { text } = await html("/ibadah");
      for (const c of ["Semua Kategori", "Ibadah Raya", "Youth &amp; Pemuda", "Anak &amp; Keluarga", "Doa &amp; Puasa"]) {
        assert.ok(text.includes(c), c);
      }
    });
  });

  describe("konten gereja (UAT)", () => {
    test("tidak ada sisa branding/istilah warisan template di halaman publik", async () => {
      const legacy = /GMS|Mawar Sharon|Mantofa|Grand Island|Pakuwon|EagleKidz|AOG Youth|Connect Group|Hospitallity|MAIN SANCTUARY|Live Streaming/i;
      for (const p of ["/", "/gereja", "/ibadah", "/pelayanan"]) {
        const { text } = await html(p);
        const hit = text.match(legacy);
        assert.equal(hit, null, `${p} masih memuat "${hit?.[0]}"`);
      }
    });

    test("jam Youth sama di beranda, profil gereja, dan footer (tidak ada 18.30 / 17.00 yang bertentangan)", async () => {
      for (const p of ["/", "/gereja", "/ibadah"]) {
        const { text } = await html(p);
        assert.ok(text.includes("17.00"), `${p} tidak menampilkan jam Youth 17.00`);
        assert.ok(!text.includes("18.30"), `${p} memuat jam Youth yang berbeda (18.30)`);
      }
    });

    test("/ibadah?kategori=... membuka kategori yang dipilih; nilai asing diabaikan", async () => {
      // Payload RSC memuat semua jadwal sebagai props; yang diperiksa adalah kartu yang benar-benar dirender (<h3>).
      const card = (title: string) => new RegExp(`<h3[^>]*>${title}</h3>`);

      const youth = await html("/ibadah?kategori=Youth%20%26%20Pemuda");
      assert.match(youth.text, card("Youth Night Uji"));
      assert.doesNotMatch(youth.text, card("Ibadah Raya Uji"));

      const bogus = await html("/ibadah?kategori=<script>alert(1)</script>");
      assert.equal(bogus.res.status, 200);
      assert.match(bogus.text, card("Youth Night Uji"));
      assert.match(bogus.text, card("Ibadah Raya Uji"));
    });

    test("tautan beranda ke info anak & remaja tidak lagi menuju anchor yang tidak ada", async () => {
      const { text } = await html("/");
      assert.ok(!text.includes("/pelayanan#youth"));
      assert.ok(text.includes("/ibadah?kategori=Youth%20%26%20Pemuda"));
    });

    test("anchor departemen di /pelayanan ada untuk tautan footer/beranda (#counseling)", async () => {
      const { text } = await html("/pelayanan");
      assert.match(text, /id="counseling"/);
    });
  });

  describe("halaman warta", () => {
    test("menampilkan warta dari database dan tidak membocorkan storage key", async () => {
      const { text } = await html("/warta");
      assert.ok(text.includes("Warta Uji Desember"));
      assert.ok(!text.includes("warta/uji.pdf"));
    });
  });

  describe("formulir", () => {
    test("/pelayanan: field wajib dan lima pilihan departemen", async () => {
      const { text } = await html("/pelayanan");
      for (const s of ["Nama Lengkap Sesuai KTP", "Nomor WhatsApp", "Email", "Kelompok Sel", "Kirim Formulir Komitmen Pelayanan"]) {
        assert.ok(text.includes(s), s);
      }
      assert.equal((text.match(/<option value="(worship|media|usher|counseling|kids)"/g) ?? []).length, 5);
    });

    test("/kartu-jemaat memuat formulir pendaftaran", async () => {
      const { text } = await html("/kartu-jemaat");
      assert.match(text, /<form/);
      assert.match(text, /Nama Lengkap/i);
    });

    test("/kartu-jemaat memuat honeypot `website` yang tersembunyi dari pengguna dan pembaca layar", async () => {
      const { text } = await html("/kartu-jemaat");
      const input = text.match(/<input[^>]*name="website"[^>]*>/)?.[0] ?? "";
      assert.ok(input, "input honeypot tidak dirender");
      assert.match(input, /tabindex="-1"/i);
      assert.match(input, /autoComplete="off"|autocomplete="off"/i);
      // Tanpa teks label: kata "Website" tidak boleh terbaca sebagai konten halaman.
      assert.match(text, /aria-hidden="true"[^>]*>\s*<input[^>]*name="website"/);
      assert.doesNotMatch(text, />\s*Website\s*</);
    });

    test("/login: input email & password, tanpa kredensial bawaan tampil di halaman", async () => {
      const { text } = await html("/login");
      assert.match(text, /type="email"/);
      assert.match(text, /type="password"/);
      assert.ok(!text.includes("AdminJcb123"));
    });
  });

  describe("kartu jemaat publik (privasi)", () => {
    test("tautan token valid menampilkan kartu tanpa nomor WA", async () => {
      const { res, text } = await html(`/kartu/${cardToken}`);
      assert.equal(res.status, 200);
      assert.ok(text.includes("Jemaat Uji Kartu"));
      assert.ok(text.includes("2026-12-01"));
      assert.ok(!text.includes("6281999888777"));
      assert.ok(!text.includes("081999888777"));
    });

    test("tautan token valid tidak menampilkan alamat jemaat (tempat tinggal)", async () => {
      const { text } = await html(`/kartu/${cardToken}`);
      assert.ok(!text.includes("Jl. Uji 1"), "alamat bocor di HTML publik");
      assert.ok(!text.includes("Tempat Tinggal"), "baris tempat tinggal tampil di kartu publik");
    });

    test("token salah: 404 dan memuat halaman not-found berbahasa Indonesia (tampilan nyata dicek di tests/browser)", async () => {
      // Next merender UI not-found dari notFound() di sisi client, jadi kontennya ada di payload RSC.
      const { res, text } = await html("/kartu/salah");
      assert.equal(res.status, 404);
      assert.ok(text.includes("Kartu jemaat tidak ditemukan"));
      assert.ok(text.includes("Daftar Kartu Jemaat"));
    });
  });

  describe("area admin", () => {
    test("tanpa login /admin dan semua sub-menu diarahkan ke /login", async () => {
      for (const p of ["/admin", "/admin/jadwal-ibadah", "/admin/warta", "/admin/saat-teduh", "/admin/kartu-jemaat", "/admin/pelayanan"]) {
        const { res } = await html(p);
        assert.equal(res.status, 307, p);
        assert.ok((res.headers.get("location") ?? "").endsWith("/login"), p);
      }
    });

    test("x-admin-key saja tidak membuka halaman admin (hanya untuk API)", async () => {
      const { res } = await html("/admin", { headers: { "x-admin-key": TEST_ADMIN_KEY } });
      assert.equal(res.status, 307);
    });

    test("dengan sesi valid: dashboard tampil lengkap dengan seluruh menu, tombol keluar, dan tanpa role", async () => {
      const token = createSessionToken({ uid: "u1", email: "admin@jcbpermata.org", name: "Admin Uji" });
      const { res, text } = await html("/admin", { headers: { cookie: `${SESSION_COOKIE}=${token}` } });
      assert.equal(res.status, 200);
      for (const s of ["Ringkasan Dashboard", "Aksi Instan", "Kartu Jemaat", "Jadwal Ibadah", "Warta Jemaat", "Saat Teduh", "Pendaftar Pelayanan", "Keluar"]) {
        assert.ok(text.includes(s), s);
      }
      assert.ok(!/SUPER_ADMIN|ADMIN_ACARA/.test(text));

      const login = await html("/login", { headers: { cookie: `${SESSION_COOKIE}=${token}` } });
      assert.equal(login.res.status, 307); // sudah login → dialihkan
    });

    test("cookie sesi palsu ditolak", async () => {
      const { res } = await html("/admin", { headers: { cookie: `${SESSION_COOKIE}=palsu.palsu` } });
      assert.equal(res.status, 307);
    });
  });
});
