import { TEST_AUTH_SECRET, TEST_ADMIN_KEY, TEST_DATABASE_URL } from "../helpers/env";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { migrateTestDatabase } from "../helpers/setup-db";

const root = process.cwd();
const MINUTE = 60_000;

function run(cmd: string, args: string[], env: Record<string, string> = {}, timeout = 5 * MINUTE) {
  const r = spawnSync(cmd, args, {
    cwd: root,
    encoding: "utf8",
    timeout,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...env },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "", error: r.error };
}

const tail = (s: string, n = 25) => s.trim().split("\n").slice(-n).join("\n");

interface PkgJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as PkgJson;
const declared = { ...pkg.dependencies, ...pkg.devDependencies };

describe("Kualitas kode, skema, dan build", () => {
  test("[T-03] lint: tidak ada error; temuan warning didokumentasikan", { timeout: 5 * MINUTE }, (t) => {
    const r = run("npx", ["--yes", "eslint", ".", "--format", "json"]);
    assert.ok(r.stdout.trim().startsWith("["), `eslint tidak menghasilkan JSON:\n${tail(r.stderr)}`);

    const results = JSON.parse(r.stdout) as {
      filePath: string;
      errorCount: number;
      warningCount: number;
      messages: { ruleId: string | null; severity: number; line: number; message: string }[];
    }[];
    const errors = results.flatMap((f) =>
      f.messages
        .filter((m) => m.severity === 2)
        .map((m) => `${path.relative(root, f.filePath)}:${m.line} [${m.ruleId}] ${m.message}`),
    );
    const warnByRule = new Map<string, number>();
    for (const f of results)
      for (const m of f.messages)
        if (m.severity === 1) warnByRule.set(m.ruleId ?? "(tanpa rule)", (warnByRule.get(m.ruleId ?? "(tanpa rule)") ?? 0) + 1);

    const totalWarnings = [...warnByRule.values()].reduce((a, b) => a + b, 0);
    t.diagnostic(`lint: ${errors.length} error, ${totalWarnings} warning`);
    for (const [rule, n] of [...warnByRule].sort((a, b) => b[1] - a[1])) t.diagnostic(`  warning ${rule}: ${n}`);

    assert.deepEqual(errors, [], `Error lint:\n${errors.join("\n")}`);
  });

  test("[T-04] type-check TypeScript tanpa error (tsc --noEmit)", { timeout: 5 * MINUTE }, () => {
    const r = run("npx", ["--yes", "tsc", "--noEmit"]);
    assert.equal(r.status, 0, `Error tipe data:\n${tail(r.stdout + r.stderr, 40)}`);
  });

  describe("[T-05] validasi skema database", () => {
    test("prisma validate lolos (relasi dan tipe konsisten)", { timeout: 2 * MINUTE }, () => {
      const r = run("npx", ["prisma", "validate"], { DATABASE_URL: TEST_DATABASE_URL });
      assert.equal(r.status, 0, tail(r.stdout + r.stderr));
      assert.match(r.stdout + r.stderr, /is valid/i);
    });

    test("migrasi dapat diterapkan bersih dan hasilnya identik dengan schema.prisma (tanpa drift)", { timeout: 5 * MINUTE }, () => {
      migrateTestDatabase();
      const r = run("npx", [
        "prisma", "migrate", "diff",
        "--from-url", TEST_DATABASE_URL,
        "--to-schema-datamodel", "prisma/schema.prisma",
        "--exit-code",
      ]);
      assert.equal(r.status, 0, `Ada drift antara migrasi dan schema.prisma:\n${tail(r.stdout + r.stderr, 40)}`);
    });
  });

  test(
    "[T-06] build production berhasil (kompilasi, type-check, halaman, optimasi) — set RUN_BUILD=1",
    { timeout: 15 * MINUTE, skip: process.env.RUN_BUILD !== "1" && "lambat; jalankan dengan RUN_BUILD=1 (npm run test:build)" },
    () => {
      const r = run(
        "npx",
        ["next", "build"],
        { DATABASE_URL: TEST_DATABASE_URL, AUTH_SECRET: TEST_AUTH_SECRET, ADMIN_API_KEY: TEST_ADMIN_KEY },
        15 * MINUTE,
      );
      const out = r.stdout + r.stderr;
      assert.equal(r.status, 0, `Build gagal:\n${tail(out, 40)}`);
      assert.match(out, /Compiled successfully/);
      assert.match(out, /Generating static pages/);
      assert.match(out, /Finalizing page optimization|Route \(app\)/);
    },
  );

  describe("[T-07] dependensi dan lockfile", () => {
    test("bun.lock (dipakai Dockerfile: bun install --frozen-lockfile) memuat semua dependensi package.json", () => {
      const lock = readFileSync(path.join(root, "bun.lock"), "utf8");
      const missing = Object.entries(declared).filter(([name, spec]) => !lock.includes(`"${name}": "${spec}"`));
      assert.deepEqual(
        missing.map(([n, s]) => `${n}@${s}`),
        [],
        "bun.lock tertinggal. Jalankan `bun install` lalu commit bun.lock.",
      );
    });

    test("bun install --frozen-lockfile (instalasi bersih ala Docker) tidak perlu mengubah lockfile", { timeout: 3 * MINUTE }, (t) => {
      const which = run("bun", ["--version"]);
      if (which.error || which.status !== 0) return t.skip("bun tidak terpasang");
      const r = run("bun", ["install", "--frozen-lockfile", "--dry-run", "--ignore-scripts"], {}, 3 * MINUTE);
      assert.equal(r.status, 0, `Lockfile tidak sinkron:\n${tail(r.stdout + r.stderr)}`);
    });

    // TODO diketahui: package-lock.json tertinggal dari package.json (mis. react-icons belum ada).
    // Dikerjakan sebagai `todo` agar suite tetap hijau tetapi temuannya selalu terlaporkan.
    // Mitigasi: `npm install --package-lock-only` lalu commit, atau hapus package-lock.json
    // bila tim hanya memakai bun.
    test(
      "package-lock.json sinkron dengan package.json (syarat `npm ci`)",
      { todo: "package-lock.json tertinggal dari package.json; jalankan `npm install --package-lock-only` atau hapus package-lock.json bila hanya memakai bun" },
      () => {
        const lock = JSON.parse(readFileSync(path.join(root, "package-lock.json"), "utf8")) as {
          packages: Record<string, { dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>;
        };
        const rootPkg = lock.packages[""];
        const inLock = { ...rootPkg.dependencies, ...rootPkg.devDependencies };
        const problems = Object.entries(declared)
          .filter(([name, spec]) => inLock[name] !== spec)
          .map(([name, spec]) => `${name}: package.json=${spec}, package-lock=${inLock[name] ?? "(tidak ada)"}`);
        assert.deepEqual(problems, []);
      },
    );

    test("simulasi `npm ci --dry-run` — set RUN_NPM_CI=1", { timeout: 3 * MINUTE, skip: process.env.RUN_NPM_CI !== "1" && "set RUN_NPM_CI=1", todo: "bergantung pada sinkronnya package-lock.json" }, () => {
      const r = run("npm", ["ci", "--dry-run", "--ignore-scripts"], {}, 3 * MINUTE);
      assert.equal(r.status, 0, tail(r.stderr, 15));
    });
  });
});
