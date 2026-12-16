import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { serviceApplicationBody, serviceStatusBody } from "@/validators/service";

const valid = {
  fullName: "Samuel Hartono",
  waNumber: "081355577788",
  email: "Samuel@Example.com",
  department: "worship",
};

describe("serviceApplicationBody", () => {
  test("data valid lolos: email di-lowercase, WA dinormalisasi, cgName kosong jadi undefined", () => {
    const r = serviceApplicationBody.safeParse({ ...valid, cgName: "  " });
    assert.equal(r.success, true);
    if (r.success) {
      assert.equal(r.data.email, "samuel@example.com");
      assert.equal(r.data.waNumber, "6281355577788");
      assert.equal(r.data.cgName, undefined);
    }
  });

  test("departemen di luar daftar, email salah, WA salah ditolak", () => {
    assert.equal(serviceApplicationBody.safeParse({ ...valid, department: "keuangan" }).success, false);
    assert.equal(serviceApplicationBody.safeParse({ ...valid, email: "bukan-email" }).success, false);
    assert.equal(serviceApplicationBody.safeParse({ ...valid, waNumber: "12" }).success, false);
  });

  test("status hanya NEW/CONTACTED/DONE", () => {
    assert.equal(serviceStatusBody.safeParse({ status: "DONE" }).success, true);
    assert.equal(serviceStatusBody.safeParse({ status: "DELETED" }).success, false);
  });
});
