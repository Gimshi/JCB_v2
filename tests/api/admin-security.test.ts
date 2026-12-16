import "../helpers/env";
import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { POST as jadwalPost } from "@/app/api/jadwal-ibadah/route";
import { PUT as jadwalPut, DELETE as jadwalDelete } from "@/app/api/jadwal-ibadah/[id]/route";
import { POST as wartaPost } from "@/app/api/warta/route";
import { PUT as wartaPut, DELETE as wartaDelete } from "@/app/api/warta/[id]/route";
import { GET as kartuAdminGet } from "@/app/api/admin/kartu-jemaat/route";
import { PATCH as kartuAdminPatch } from "@/app/api/admin/kartu-jemaat/[id]/route";
import { GET as teduhGet, POST as teduhPost } from "@/app/api/saat-teduh/route";
import { PUT as teduhPut, DELETE as teduhDelete } from "@/app/api/saat-teduh/[id]/route";
import { GET as pelayananGet } from "@/app/api/pelayanan/route";
import { PATCH as pelayananPatch, DELETE as pelayananDelete } from "@/app/api/pelayanan/[id]/route";
import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/session";
import { prisma, resetDatabase } from "../helpers/db";
import { TEST_ADMIN_KEY } from "../helpers/env";
import { adminHeaders, getRequest, jsonRequest, params, readBody } from "../helpers/http";

type Handler = (req: Request, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;

const validSchedule = {
  title: "Ibadah Raya",
  category: "Ibadah Raya",
  date: "2099-01-10",
  time: "09:00",
  location: "Ruang Utama",
  speaker: "Pdt. Daniel",
};

/** Semua endpoint admin. Setiap entri harus menolak akses tanpa kredensial. */
const PROTECTED: { name: string; call: (headers: Record<string, string>) => Promise<Response> }[] = [
  { name: "POST /api/jadwal-ibadah", call: (h) => jadwalPost(jsonRequest("POST", "/api/jadwal-ibadah", validSchedule, h)) },
  { name: "PUT /api/jadwal-ibadah/[id]", call: (h) => (jadwalPut as Handler)(jsonRequest("PUT", "/api/jadwal-ibadah/x", validSchedule, h), params({ id: "x" })) },
  { name: "DELETE /api/jadwal-ibadah/[id]", call: (h) => (jadwalDelete as Handler)(jsonRequest("DELETE", "/api/jadwal-ibadah/x", undefined, h), params({ id: "x" })) },
  { name: "POST /api/warta", call: (h) => wartaPost(new Request("http://localhost:3000/api/warta", { method: "POST", headers: h, body: new FormData() })) },
  { name: "PUT /api/warta/[id]", call: (h) => (wartaPut as Handler)(jsonRequest("PUT", "/api/warta/x", {}, h), params({ id: "x" })) },
  { name: "DELETE /api/warta/[id]", call: (h) => (wartaDelete as Handler)(jsonRequest("DELETE", "/api/warta/x", undefined, h), params({ id: "x" })) },
  { name: "GET /api/admin/kartu-jemaat", call: (h) => kartuAdminGet(getRequest("/api/admin/kartu-jemaat", h)) },
  { name: "PATCH /api/admin/kartu-jemaat/[id]", call: (h) => (kartuAdminPatch as Handler)(jsonRequest("PATCH", "/api/admin/kartu-jemaat/x", { action: "approve" }, h), params({ id: "x" })) },
  { name: "GET /api/saat-teduh?all=1", call: (h) => teduhGet(getRequest("/api/saat-teduh?all=1", h)) },
  { name: "GET /api/saat-teduh?status=DRAFT", call: (h) => teduhGet(getRequest("/api/saat-teduh?status=DRAFT", h)) },
  { name: "POST /api/saat-teduh", call: (h) => teduhPost(jsonRequest("POST", "/api/saat-teduh", {}, h)) },
  { name: "PUT /api/saat-teduh/[id]", call: (h) => (teduhPut as Handler)(jsonRequest("PUT", "/api/saat-teduh/x", {}, h), params({ id: "x" })) },
  { name: "DELETE /api/saat-teduh/[id]", call: (h) => (teduhDelete as Handler)(jsonRequest("DELETE", "/api/saat-teduh/x", undefined, h), params({ id: "x" })) },
  { name: "GET /api/pelayanan", call: (h) => pelayananGet(getRequest("/api/pelayanan", h)) },
  { name: "PATCH /api/pelayanan/[id]", call: (h) => (pelayananPatch as Handler)(jsonRequest("PATCH", "/api/pelayanan/x", { status: "DONE" }, h), params({ id: "x" })) },
  { name: "DELETE /api/pelayanan/[id]", call: (h) => (pelayananDelete as Handler)(jsonRequest("DELETE", "/api/pelayanan/x", undefined, h), params({ id: "x" })) },
];

describe("[T-API-02] keamanan administrator", () => {
  beforeEach(resetDatabase);
  after(() => prisma.$disconnect());

  test("tanpa API Key: seluruh endpoint admin menjawab 401 UNAUTHORIZED", async () => {
    for (const { name, call } of PROTECTED) {
      const res = await call({});
      assert.equal(res.status, 401, name);
      assert.equal((await readBody(res)).error?.code, "UNAUTHORIZED", name);
    }
  });

  test("API Key salah (termasuk beda huruf besar/kecil, awalan tambahan, dan beda panjang): 401", async () => {
    for (const key of ["salah", "", TEST_ADMIN_KEY.toUpperCase(), `x${TEST_ADMIN_KEY}`, TEST_ADMIN_KEY.slice(0, -1)]) {
      for (const { name, call } of PROTECTED) {
        const res = await call({ "x-admin-key": key });
        assert.equal(res.status, 401, `${name} dengan key "${key}"`);
      }
    }
  });

  test("API Key benar: data valid berhasil dibuat (201)", async () => {
    const res = await jadwalPost(jsonRequest("POST", "/api/jadwal-ibadah", validSchedule, adminHeaders()));
    assert.equal(res.status, 201);
    const b = await readBody(res);
    assert.equal(b.ok, true);
    assert.equal(b.data.title, "Ibadah Raya");
    assert.equal(await prisma.worshipSchedule.count(), 1);
  });

  test("tanpa kredensial, tidak ada data yang tersimpan (tidak ada efek samping)", async () => {
    await jadwalPost(jsonRequest("POST", "/api/jadwal-ibadah", validSchedule));
    assert.equal(await prisma.worshipSchedule.count(), 0);
  });

  test("sesi login (cookie) yang valid diterima tanpa API Key", async () => {
    const token = createSessionToken({ uid: "u1", email: "a@b.c", name: "Admin" });
    const res = await jadwalPost(
      jsonRequest("POST", "/api/jadwal-ibadah", validSchedule, { cookie: `${SESSION_COOKIE}=${token}` }),
    );
    assert.equal(res.status, 201);
  });

  test("cookie sesi palsu, rusak, atau kedaluwarsa ditolak 401", async () => {
    const fresh = createSessionToken({ uid: "u1", email: "a@b.c", name: "Admin" });
    const [body, sig] = fresh.split(".");
    const expired = createSessionToken(
      { uid: "u1", email: "a@b.c", name: "Admin" },
      Date.now() - (SESSION_TTL_SECONDS + 60) * 1000,
    );
    for (const value of ["abc.def", `${body}.${sig}x`, `x${body}.${sig}`, expired, ""]) {
      const res = await jadwalPost(
        jsonRequest("POST", "/api/jadwal-ibadah", validSchedule, { cookie: `${SESSION_COOKIE}=${value}` }),
      );
      assert.equal(res.status, 401, value.slice(0, 12));
    }
  });

  test("ADMIN_API_KEY tidak diatur di server dan tanpa sesi: 500 SERVER_MISCONFIGURED (gagal aman, bukan terbuka)", async () => {
    const saved = process.env.ADMIN_API_KEY;
    delete process.env.ADMIN_API_KEY;
    try {
      const res = await jadwalPost(jsonRequest("POST", "/api/jadwal-ibadah", validSchedule, { "x-admin-key": "" }));
      assert.equal(res.status, 500);
      assert.equal((await readBody(res)).error?.code, "SERVER_MISCONFIGURED");
      assert.equal(await prisma.worshipSchedule.count(), 0);
    } finally {
      process.env.ADMIN_API_KEY = saved;
    }
  });
});
