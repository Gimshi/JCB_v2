import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import {
  createSessionToken,
  readCookie,
  SESSION_TTL_SECONDS,
  verifySessionToken,
} from "@/lib/session";

const user = { uid: "u1", email: "admin@jcbpermata.org", name: "Admin" };
const originalSecret = process.env.AUTH_SECRET;

describe("session token", () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = "unit-test-secret-0123456789abcdef";
  });
  afterEach(() => {
    if (originalSecret === undefined) delete process.env.AUTH_SECRET;
    else process.env.AUTH_SECRET = originalSecret;
  });

  test("token valid dapat diverifikasi dan memuat data pengguna", () => {
    const payload = verifySessionToken(createSessionToken(user));
    assert.ok(payload);
    assert.equal(payload.uid, "u1");
    assert.equal(payload.email, user.email);
  });

  test("token kedaluwarsa ditolak", () => {
    const now = Date.now();
    const token = createSessionToken(user, now);
    assert.ok(verifySessionToken(token, now + (SESSION_TTL_SECONDS - 5) * 1000));
    assert.equal(verifySessionToken(token, now + (SESSION_TTL_SECONDS + 5) * 1000), null);
  });

  test("token yang dimodifikasi (payload atau tanda tangan) ditolak", () => {
    const token = createSessionToken(user);
    const [body, sig] = token.split(".");
    const forged = Buffer.from(
      JSON.stringify({ ...user, uid: "attacker", exp: Math.floor(Date.now() / 1000) + 9999 }),
    ).toString("base64url");
    assert.equal(verifySessionToken(`${forged}.${sig}`), null);
    assert.equal(verifySessionToken(`${body}.${sig.slice(0, -2)}xx`), null);
  });

  test("token yang ditandatangani secret lain ditolak", () => {
    const token = createSessionToken(user);
    process.env.AUTH_SECRET = "another-secret-0123456789abcdef";
    assert.equal(verifySessionToken(token), null);
  });

  test("nilai kosong atau sampah ditolak tanpa melempar error", () => {
    for (const bad of [undefined, null, "", "abc", "a.b", "a.b.c", ".", "...."]) {
      assert.equal(verifySessionToken(bad), null);
    }
  });

  test("AUTH_SECRET tidak diatur: pembuatan token gagal, verifikasi menolak semua sesi", () => {
    const token = createSessionToken(user);
    delete process.env.AUTH_SECRET;
    assert.throws(() => createSessionToken(user), /AUTH_SECRET/);
    assert.equal(verifySessionToken(token), null);
  });
});

describe("readCookie", () => {
  test("membaca cookie tertentu dari header", () => {
    assert.equal(readCookie("a=1; jcb_session=abc.def; b=2", "jcb_session"), "abc.def");
    assert.equal(readCookie("a=1", "jcb_session"), undefined);
    assert.equal(readCookie(null, "jcb_session"), undefined);
  });
});
