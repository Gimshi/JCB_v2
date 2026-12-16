import "../helpers/env";
import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { GET as pelayananList, POST as pelayananPost } from "@/app/api/pelayanan/route";
import { PATCH as pelayananPatch, DELETE as pelayananDelete } from "@/app/api/pelayanan/[id]/route";
import { GET as teduhList, POST as teduhPost } from "@/app/api/saat-teduh/route";
import { prisma, resetDatabase } from "../helpers/db";
import { adminHeaders, getRequest, jsonRequest, params, readBody, uniqueIp } from "../helpers/http";

type Ctx = ReturnType<typeof params>;
const applicant = (over: Record<string, unknown> = {}) => ({
  fullName: "Samuel Hartono",
  waNumber: "0813-5557-7788",
  email: "samuel@example.com",
  department: "worship",
  cgName: "CG Pemuda Darmo",
  ...over,
});
const postApplication = (body: unknown, ip = uniqueIp()) =>
  pelayananPost(jsonRequest("POST", "/api/pelayanan", body, { "x-forwarded-for": ip }));

describe("Pendaftaran pelayanan (API)", () => {
  beforeEach(resetDatabase);
  after(() => prisma.$disconnect());

  test("pendaftaran valid tersimpan sebagai NEW dengan nomor WA 628...; respons tidak membocorkan data", async () => {
    const res = await postApplication(applicant());
    assert.equal(res.status, 201);
    const b = await readBody(res);
    assert.deepEqual(Object.keys(b.data), ["id"]);
    const row = await prisma.serviceApplication.findUniqueOrThrow({ where: { id: b.data.id } });
    assert.equal(row.status, "NEW");
    assert.equal(row.waNumber, "6281355577788");
  });

  test("data tidak valid, departemen di luar daftar, dan honeypot ditolak", async () => {
    const bad = await postApplication(applicant({ fullName: "x", email: "salah", department: "keuangan", waNumber: "1" }));
    assert.equal(bad.status, 400);
    const fe = (await readBody(bad)).error?.fieldErrors ?? {};
    for (const f of ["fullName", "email", "department", "waNumber"]) assert.ok(fe[f], f);

    const spam = await postApplication(applicant({ website: "http://spam" }));
    assert.equal(spam.status, 400);
    assert.equal((await readBody(spam)).error?.code, "SPAM_DETECTED");
    assert.equal(await prisma.serviceApplication.count(), 0);
  });

  test("duplikat (WA + departemen sama, masih diproses): 409; departemen lain boleh", async () => {
    assert.equal((await postApplication(applicant())).status, 201);
    const dup = await postApplication(applicant({ waNumber: "+62 813 5557 7788" }));
    assert.equal(dup.status, 409);
    assert.equal((await readBody(dup)).error?.code, "DUPLICATE_APPLICATION");
    assert.equal((await postApplication(applicant({ department: "media" }))).status, 201);
  });

  test("rate limit: percobaan ke-6 dari IP yang sama 429", async () => {
    const ip = uniqueIp();
    for (let i = 0; i < 5; i++) await postApplication({ fullName: "x" }, ip);
    const res = await postApplication(applicant(), ip);
    assert.equal(res.status, 429);
    assert.equal((await readBody(res)).error?.code, "RATE_LIMITED");
  });

  test("admin: daftar, filter status, ubah status, hapus", async () => {
    const { data } = await readBody(await postApplication(applicant()));
    await postApplication(applicant({ fullName: "Grace Natalia", waNumber: "085733344455", department: "kids" }));

    const all = await readBody(await pelayananList(getRequest("/api/pelayanan", adminHeaders())));
    assert.equal(all.data.total, 2);

    const patch = await (pelayananPatch as (r: Request, c: Ctx) => Promise<Response>)(
      jsonRequest("PATCH", `/api/pelayanan/${data.id}`, { status: "CONTACTED" }, adminHeaders()),
      params({ id: data.id }),
    );
    assert.equal(patch.status, 200);
    assert.equal((await readBody(patch)).data.status, "CONTACTED");

    const filtered = await readBody(await pelayananList(getRequest("/api/pelayanan?status=NEW", adminHeaders())));
    assert.equal(filtered.data.total, 1);

    const badStatus = await (pelayananPatch as (r: Request, c: Ctx) => Promise<Response>)(
      jsonRequest("PATCH", `/api/pelayanan/${data.id}`, { status: "HAPUS" }, adminHeaders()),
      params({ id: data.id }),
    );
    assert.equal(badStatus.status, 400);

    const del = await (pelayananDelete as (r: Request, c: Ctx) => Promise<Response>)(
      jsonRequest("DELETE", `/api/pelayanan/${data.id}`, undefined, adminHeaders()),
      params({ id: data.id }),
    );
    assert.equal(del.status, 200);
    assert.equal(await prisma.serviceApplication.count(), 1);
  });
});

describe("Saat teduh (API)", () => {
  beforeEach(resetDatabase);

  const devotional = (over: Record<string, unknown> = {}) => ({
    title: "Tenang di Tengah Badai",
    date: "2026-12-16",
    verse: "Markus 4:39",
    content: "Isi renungan.",
    status: "PUBLISHED",
    ...over,
  });

  test("publik hanya melihat PUBLISHED; draft memerlukan akses admin", async () => {
    await teduhPost(jsonRequest("POST", "/api/saat-teduh", devotional(), adminHeaders()));
    await teduhPost(jsonRequest("POST", "/api/saat-teduh", devotional({ title: "Draft Rahasia", status: "DRAFT" }), adminHeaders()));

    const pub = await readBody(await teduhList(getRequest("/api/saat-teduh")));
    assert.deepEqual(pub.data.items.map((i: { title: string }) => i.title), ["Tenang di Tengah Badai"]);

    assert.equal((await teduhList(getRequest("/api/saat-teduh?status=DRAFT"))).status, 401);
    assert.equal((await teduhList(getRequest("/api/saat-teduh?all=1"))).status, 401);

    const admin = await readBody(await teduhList(getRequest("/api/saat-teduh?all=1", adminHeaders())));
    assert.equal(admin.data.total, 2);
  });

  test("validasi: judul/isi kosong dan tanggal mustahil ditolak 400", async () => {
    for (const over of [{ title: "" }, { content: "" }, { date: "2026-02-31" }, { status: "ARSIP" }]) {
      const res = await teduhPost(jsonRequest("POST", "/api/saat-teduh", devotional(over), adminHeaders()));
      assert.equal(res.status, 400, JSON.stringify(over));
    }
    assert.equal(await prisma.devotional.count(), 0);
  });

  after(() => prisma.$disconnect());
});
