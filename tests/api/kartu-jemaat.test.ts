import "../helpers/env";
import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { POST as register } from "@/app/api/kartu-jemaat/route";
import { GET as adminList } from "@/app/api/admin/kartu-jemaat/route";
import { PATCH as decide } from "@/app/api/admin/kartu-jemaat/[id]/route";
import { GET as publicCard } from "@/app/api/kartu/[token]/route";
import { getMonthlyCardQuota } from "@/services/memberService";
import { prisma, resetDatabase } from "../helpers/db";
import { adminHeaders, getRequest, jsonRequest, params, readBody, uniqueIp } from "../helpers/http";

const person = (over: Record<string, unknown> = {}) => ({
  fullName: "Yohanes Budi Santoso",
  birthDate: "1995-03-14",
  residence: "Jl. Raya Darmo No. 12, Surabaya",
  waNumber: "0812-3456-7890",
  ...over,
});

const post = (body: unknown, ip = uniqueIp()) =>
  register(jsonRequest("POST", "/api/kartu-jemaat", body, { "x-forwarded-for": ip }));

const wibPeriod = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit" })
    .format(new Date())
    .slice(0, 7);

async function registerOne(over: Record<string, unknown> = {}) {
  const res = await post(person(over));
  assert.equal(res.status, 201);
  return (await readBody(res)).data as { id: string };
}

const decideReq = (id: string, body: unknown, headers = adminHeaders()) =>
  (decide as (r: Request, c: ReturnType<typeof params>) => Promise<Response>)(
    jsonRequest("PATCH", `/api/admin/kartu-jemaat/${id}`, body, headers),
    params({ id }),
  );

describe("Kartu jemaat (API)", () => {
  beforeEach(resetDatabase);
  after(() => prisma.$disconnect());

  describe("[T-API-03] pendaftaran kartu jemaat", () => {
    test("pendaftaran valid: 201, status PENDING, nomor WA tersimpan 628...", async () => {
      const res = await post(person());
      assert.equal(res.status, 201);
      const b = await readBody(res);
      assert.equal(b.ok, true);
      assert.equal(b.data.status, "PENDING");
      assert.match(b.data.submittedAt, /^\d{4}-\d{2}-\d{2}$/);

      const row = await prisma.memberRegistration.findUniqueOrThrow({ where: { id: b.data.id } });
      assert.equal(row.waNumber, "6281234567890");
      assert.equal(row.status, "PENDING");
      assert.equal(row.cardNumber, null);
      assert.equal(row.cardToken, null);
    });

    test("respons pendaftaran tidak membocorkan nomor WA maupun data pribadi", async () => {
      const b = await readBody(await post(person()));
      assert.deepEqual(Object.keys(b.data).sort(), ["id", "status", "submittedAt"]);
    });

    test("format nomor 08, +62, dan 628 semuanya tersimpan sebagai 628...", async () => {
      for (const [i, wa] of ["081234567891", "+6281234567892", "6281234567893"].entries()) {
        const { id } = await registerOne({ fullName: `Jemaat Nomor ${i}`, waNumber: wa });
        const row = await prisma.memberRegistration.findUniqueOrThrow({ where: { id } });
        assert.equal(row.waNumber, `628123456789${i + 1}`);
      }
    });

    test("identitas yang sama didaftarkan lagi: 409 DUPLICATE_REGISTRATION", async () => {
      await registerOne();
      // Beda huruf besar/kecil nama dan beda format nomor, tetap dianggap sama.
      const res = await post(person({ fullName: "YOHANES BUDI SANTOSO", waNumber: "+62 812 3456 7890" }));
      assert.equal(res.status, 409);
      assert.equal((await readBody(res)).error?.code, "DUPLICATE_REGISTRATION");
      assert.equal(await prisma.memberRegistration.count(), 1);
    });

    test("identitas yang sama boleh mendaftar lagi setelah ditolak", async () => {
      const { id } = await registerOne();
      assert.equal((await decideReq(id, { action: "reject", reason: "Data belum lengkap" })).status, 200);
      const again = await post(person());
      assert.equal(again.status, 201);
    });

    test("orang berbeda dengan nomor berbeda tidak dianggap duplikat", async () => {
      await registerOne();
      assert.equal((await post(person({ fullName: "Maria Magdalena", waNumber: "082198765432" }))).status, 201);
    });
  });

  describe("[T-API-04] validasi dan pembatasan spam (rate limiting)", () => {
    test("data tidak valid ditolak 400 dengan fieldErrors per field, tidak ada yang tersimpan", async () => {
      const res = await post({ fullName: "Yo", birthDate: "2999-01-01", residence: "", waNumber: "123" });
      assert.equal(res.status, 400);
      const b = await readBody(res);
      assert.equal(b.error?.code, "VALIDATION_ERROR");
      for (const f of ["fullName", "birthDate", "residence", "waNumber"]) {
        assert.ok(b.error?.fieldErrors?.[f], `fieldErrors.${f}`);
      }
      assert.equal(await prisma.memberRegistration.count(), 0);
    });

    test("birthDate tidak dikirim: pesan error berbahasa Indonesia", async () => {
      const { birthDate: _omit, ...withoutBirthDate } = person();
      void _omit;
      const res = await post(withoutBirthDate);
      assert.equal(res.status, 400);
      const b = await readBody(res);
      assert.deepEqual(b.error?.fieldErrors?.birthDate, ["Tanggal lahir wajib diisi."]);
    });

    test("body bukan JSON: 400 INVALID_JSON", async () => {
      const res = await register(
        new Request("http://localhost:3000/api/kartu-jemaat", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
          body: "bukan json",
        }),
      );
      assert.equal(res.status, 400);
      assert.equal((await readBody(res)).error?.code, "INVALID_JSON");
    });

    test("honeypot terisi: 400 SPAM_DETECTED dan tidak tersimpan", async () => {
      const res = await post(person({ website: "http://spam.example" }));
      assert.equal(res.status, 400);
      assert.equal((await readBody(res)).error?.code, "SPAM_DETECTED");
      assert.equal(await prisma.memberRegistration.count(), 0);
    });

    test("pendaftaran berulang dari IP yang sama: ke-6 ditolak 429 RATE_LIMITED + Retry-After", async () => {
      const ip = uniqueIp();
      for (let i = 1; i <= 5; i++) {
        const res = await post(person({ fullName: `Jemaat Ke ${i}`, waNumber: `08120000000${i}0` }), ip);
        assert.equal(res.status, 201, `percobaan ${i}`);
      }
      const blocked = await post(person({ fullName: "Jemaat Ke 6", waNumber: "081200000060" }), ip);
      assert.equal(blocked.status, 429);
      assert.equal((await readBody(blocked)).error?.code, "RATE_LIMITED");
      assert.ok(Number(blocked.headers.get("retry-after")) > 0);
      assert.equal(await prisma.memberRegistration.count(), 5);
    });

    test("percobaan dengan data tidak valid juga dihitung ke batas", async () => {
      const ip = uniqueIp();
      for (let i = 0; i < 5; i++) assert.equal((await post({ fullName: "x" }, ip)).status, 400);
      assert.equal((await post(person(), ip)).status, 429);
    });

    test("batas dihitung per IP: IP lain tetap bisa mendaftar", async () => {
      const ip = uniqueIp();
      for (let i = 0; i < 6; i++) await post({ fullName: "x" }, ip);
      assert.equal((await post({ fullName: "x" }, ip)).status, 429);
      assert.equal((await post(person(), uniqueIp())).status, 201);
    });
  });

  describe("[T-API-05] persetujuan dan penolakan oleh administrator", () => {
    test("setujui: membuat nomor kartu YYYY-MM-NN dan tautan khusus (token acak)", async () => {
      const { id } = await registerOne();
      const res = await decideReq(id, { action: "approve" });
      assert.equal(res.status, 200);
      const { data } = await readBody(res);
      assert.equal(data.status, "APPROVED");
      assert.equal(data.cardNumber, `${wibPeriod()}-01`);
      assert.match(data.cardToken, /^[A-Za-z0-9_-]{43}$/); // 32 byte acak, base64url
      assert.equal(data.cardUrl, `/api/kartu/${data.cardToken}`);
      assert.ok(data.approvedAt);
    });

    test("nomor kartu berurutan dan token unik antar jemaat", async () => {
      const a = await registerOne({ fullName: "Jemaat Satu", waNumber: "081200000001" });
      const b = await registerOne({ fullName: "Jemaat Dua", waNumber: "081200000002" });
      const da = (await readBody(await decideReq(a.id, { action: "approve" }))).data;
      const db = (await readBody(await decideReq(b.id, { action: "approve" }))).data;
      assert.equal(da.cardNumber.slice(-2), "01");
      assert.equal(db.cardNumber.slice(-2), "02");
      assert.notEqual(da.cardToken, db.cardToken);
    });

    test("menyetujui dua kali bersifat idempoten (nomor tidak bertambah)", async () => {
      const { id } = await registerOne();
      const first = (await readBody(await decideReq(id, { action: "approve" }))).data;
      const second = (await readBody(await decideReq(id, { action: "approve" }))).data;
      assert.equal(second.cardNumber, first.cardNumber);
      assert.equal(second.cardToken, first.cardToken);
      const seq = await prisma.cardSequence.findUniqueOrThrow({ where: { period: wibPeriod() } });
      assert.equal(seq.lastNumber, 1);
    });

    test("indikator kuota bulanan: bertambah per approve baru, tidak bertambah saat approve diulang", async () => {
      const before = await getMonthlyCardQuota();
      assert.equal(before.used, 0);
      assert.equal(before.max, 99);
      assert.equal(before.period, wibPeriod());
      assert.match(before.label, /\d{4}$/); // "<Bulan> <tahun>"

      const { id } = await registerOne();
      await decideReq(id, { action: "approve" });
      await decideReq(id, { action: "approve" });
      const after = await getMonthlyCardQuota();
      assert.equal(after.used, 1);
    });

    test("tolak: menyimpan alasan penolakan dan tidak membuat nomor/token kartu", async () => {
      const { id } = await registerOne();
      const res = await decideReq(id, { action: "reject", reason: "Alamat domisili belum lengkap." });
      assert.equal(res.status, 200);
      const { data } = await readBody(res);
      assert.equal(data.status, "REJECTED");
      assert.equal(data.rejectReason, "Alamat domisili belum lengkap.");
      assert.equal(data.cardNumber, null);
      assert.equal(data.cardToken, null);
    });

    test("tolak tanpa alasan / alasan terlalu pendek: 400", async () => {
      const { id } = await registerOne();
      assert.equal((await decideReq(id, { action: "reject" })).status, 400);
      assert.equal((await decideReq(id, { action: "reject", reason: "ab" })).status, 400);
      assert.equal((await decideReq(id, { action: "hapus" })).status, 400);
      assert.equal((await prisma.memberRegistration.findUniqueOrThrow({ where: { id } })).status, "PENDING");
    });

    test("transisi terlarang: ditolak tidak bisa disetujui, disetujui tidak bisa ditolak (409 INVALID_STATUS)", async () => {
      const rejected = await registerOne({ fullName: "Ditolak Dulu", waNumber: "081200000011" });
      await decideReq(rejected.id, { action: "reject", reason: "Data tidak sesuai" });
      const r1 = await decideReq(rejected.id, { action: "approve" });
      assert.equal(r1.status, 409);
      assert.equal((await readBody(r1)).error?.code, "INVALID_STATUS");

      const approved = await registerOne({ fullName: "Disetujui Dulu", waNumber: "081200000012" });
      await decideReq(approved.id, { action: "approve" });
      const r2 = await decideReq(approved.id, { action: "reject", reason: "Berubah pikiran" });
      assert.equal(r2.status, 409);
      assert.equal((await readBody(r2)).error?.code, "INVALID_STATUS");
    });

    test("id tidak dikenal: 404", async () => {
      assert.equal((await decideReq("tidak-ada", { action: "approve" })).status, 404);
    });

    test("kuota 99 kartu/bulan: persetujuan ke-100 ditolak 409 QUOTA_EXCEEDED dan status tetap PENDING", async () => {
      await prisma.cardSequence.create({ data: { period: wibPeriod(), lastNumber: 99 } });
      const { id } = await registerOne();
      const res = await decideReq(id, { action: "approve" });
      assert.equal(res.status, 409);
      assert.equal((await readBody(res)).error?.code, "QUOTA_EXCEEDED");
      const row = await prisma.memberRegistration.findUniqueOrThrow({ where: { id } });
      assert.equal(row.status, "PENDING");
      assert.equal(row.cardNumber, null);
      assert.equal((await prisma.cardSequence.findUniqueOrThrow({ where: { period: wibPeriod() } })).lastNumber, 99);
    });

    test("daftar admin menampilkan hitungan per status dan mendukung filter", async () => {
      const a = await registerOne({ fullName: "Jemaat A", waNumber: "081200000021" });
      await registerOne({ fullName: "Jemaat B", waNumber: "081200000022" });
      await decideReq(a.id, { action: "approve" });

      const all = await readBody(await adminList(getRequest("/api/admin/kartu-jemaat", adminHeaders())));
      assert.deepEqual(all.data.counts, { ALL: 2, PENDING: 1, APPROVED: 1, REJECTED: 0 });

      const pending = await readBody(await adminList(getRequest("/api/admin/kartu-jemaat?status=PENDING", adminHeaders())));
      assert.equal(pending.data.items.length, 1);
      assert.equal(pending.data.items[0].fullName, "Jemaat B");

      const bad = await adminList(getRequest("/api/admin/kartu-jemaat?status=LAIN", adminHeaders()));
      assert.equal(bad.status, 400);
    });
  });

  describe("perlindungan tautan kartu jemaat (risiko kebocoran data pribadi)", () => {
    const card = (token: string) =>
      (publicCard as (r: Request, c: ReturnType<typeof params>) => Promise<Response>)(
        getRequest(`/api/kartu/${token}`),
        params({ token }),
      );

    async function approved() {
      const { id } = await registerOne();
      return (await readBody(await decideReq(id, { action: "approve" }))).data as {
        cardToken: string;
        cardNumber: string;
        id: string;
      };
    }

    test("token valid menampilkan kartu tanpa nomor WA dan tanpa id internal", async () => {
      const a = await approved();
      const res = await card(a.cardToken);
      assert.equal(res.status, 200);
      const { data } = await readBody(res);
      assert.deepEqual(Object.keys(data).sort(), ["approvedAt", "birthDate", "cardNumber", "fullName"]);
      const raw = JSON.stringify(data);
      assert.ok(!raw.includes("6281234567890"), "nomor WA bocor");
      assert.ok(!raw.includes(person().residence), "alamat jemaat bocor");
      assert.ok(!raw.includes(a.id), "id internal bocor");
    });

    test("token tidak dikenal, terlalu pendek, atau karakter aneh: 404", async () => {
      await approved();
      for (const t of ["tidak-ada", "a", "x".repeat(43), "../../etc/passwd", "%00", "' OR 1=1 --"]) {
        assert.equal((await card(t)).status, 404, t);
      }
    });

    test("nomor kartu dan id pendaftaran tidak bisa dipakai sebagai token (tidak bisa ditebak/enumerasi)", async () => {
      const a = await approved();
      assert.equal((await card(a.cardNumber)).status, 404);
      assert.equal((await card(a.id)).status, 404);
    });

    test("pendaftaran PENDING atau REJECTED tidak punya tautan kartu", async () => {
      const pending = await registerOne({ fullName: "Masih Pending", waNumber: "081200000031" });
      const rejected = await registerOne({ fullName: "Sudah Ditolak", waNumber: "081200000032" });
      await decideReq(rejected.id, { action: "reject", reason: "Data tidak sesuai" });
      for (const { id } of [pending, rejected]) {
        const row = await prisma.memberRegistration.findUniqueOrThrow({ where: { id } });
        assert.equal(row.cardToken, null);
      }
    });

    test("token tidak dapat dipakai bila status pendaftaran bukan APPROVED", async () => {
      const a = await approved();
      await prisma.memberRegistration.update({ where: { id: a.id }, data: { status: "REJECTED" } });
      assert.equal((await card(a.cardToken)).status, 404);
    });
  });
});
