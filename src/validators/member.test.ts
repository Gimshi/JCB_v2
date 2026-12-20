import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { memberDecisionBody, memberRegistrationBody } from "@/validators/member";

const valid = {
  fullName: "Yohanes Budi Santoso",
  birthDate: "1995-03-14",
  residence: "Jl. Raya Darmo No. 12, Surabaya",
  waNumber: "0812-3456-7890",
};

describe("memberRegistrationBody [T-API-03, T-API-04]", () => {
  test("data valid lolos dan nomor WA dinormalisasi ke 628...", () => {
    const r = memberRegistrationBody.safeParse(valid);
    assert.equal(r.success, true);
    if (r.success) assert.equal(r.data.waNumber, "6281234567890");
  });

  test("data tidak valid ditolak dengan pesan per field", () => {
    const r = memberRegistrationBody.safeParse({
      fullName: "Yo",
      birthDate: "2999-01-01",
      residence: "",
      waNumber: "123",
    });
    assert.equal(r.success, false);
    if (!r.success) {
      const fields = r.error.issues.map((i) => i.path[0]);
      for (const f of ["fullName", "birthDate", "residence", "waNumber"]) assert.ok(fields.includes(f), f);
    }
  });

  test("tanggal lahir tidak dikirim: pesan berbahasa Indonesia, bukan pesan bawaan Zod", () => {
    const { birthDate: _omit, ...rest } = valid;
    void _omit;
    const r = memberRegistrationBody.safeParse(rest);
    assert.equal(r.success, false);
    if (!r.success) {
      const issue = r.error.issues.find((i) => i.path[0] === "birthDate");
      assert.equal(issue?.message, "Tanggal lahir wajib diisi.");
    }
  });

  test("tanggal lahir mustahil (2026-02-31) ditolak", () => {
    assert.equal(memberRegistrationBody.safeParse({ ...valid, birthDate: "2026-02-31" }).success, false);
  });
});

describe("memberDecisionBody [T-API-05]", () => {
  test("approve tanpa alasan lolos; reject wajib alasan minimal 3 karakter", () => {
    assert.equal(memberDecisionBody.safeParse({ action: "approve" }).success, true);
    assert.equal(memberDecisionBody.safeParse({ action: "reject" }).success, false);
    assert.equal(memberDecisionBody.safeParse({ action: "reject", reason: "ab" }).success, false);
    assert.equal(memberDecisionBody.safeParse({ action: "reject", reason: "Alamat belum jelas" }).success, true);
    assert.equal(memberDecisionBody.safeParse({ action: "hapus" }).success, false);
  });
});
