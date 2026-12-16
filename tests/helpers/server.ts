import "./env";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";

const root = process.cwd();

export const hasBuild = () => existsSync(path.join(root, ".next", "BUILD_ID"));

async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.listen(0, () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
    s.on("error", reject);
  });
}

async function waitReady(url: string, ms = 60_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server tidak siap dalam ${ms} ms`);
}

export interface TestServer {
  base: string;
  stop(): void;
}

/**
 * Jalankan `next start` (butuh `npm run build`) terhadap DB/storage khusus test.
 * Bila BASE_URL diisi, memakai server yang sudah berjalan dan tidak menjalankan apa pun.
 */
export async function startServer(): Promise<TestServer> {
  if (process.env.BASE_URL) return { base: process.env.BASE_URL, stop() {} };

  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const child: ChildProcess = spawn(
    process.execPath,
    [path.join(root, "node_modules/next/dist/bin/next"), "start", "-p", String(port)],
    { cwd: root, env: { ...process.env }, stdio: "ignore" },
  );
  await waitReady(`${base}/login`);
  return { base, stop: () => void child.kill("SIGTERM") };
}
