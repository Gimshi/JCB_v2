import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password (scrypt)", () => {
  test("hash berformat scrypt$salt$hash dan tidak memuat password asli", () => {
    const hash = hashPassword("RahasiaJcb123!");
    assert.match(hash, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    assert.ok(!hash.includes("RahasiaJcb123!"));
  });

  test("salt acak: hash dua kali untuk password sama berbeda", () => {
    assert.notEqual(hashPassword("sama"), hashPassword("sama"));
  });

  test("password benar lolos, password salah ditolak", () => {
    const hash = hashPassword("RahasiaJcb123!");
    assert.equal(verifyPassword("RahasiaJcb123!", hash), true);
    assert.equal(verifyPassword("rahasiajcb123!", hash), false);
    assert.equal(verifyPassword("", hash), false);
  });

  test("hash kosong/rusak/null tidak pernah lolos dan tidak melempar error", () => {
    assert.equal(verifyPassword("apa saja", null), false);
    assert.equal(verifyPassword("apa saja", undefined), false);
    assert.equal(verifyPassword("apa saja", ""), false);
    assert.equal(verifyPassword("apa saja", "bukan-hash"), false);
    assert.equal(verifyPassword("apa saja", "bcrypt$aa$bb"), false);
  });
});
