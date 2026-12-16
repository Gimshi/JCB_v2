import "./env";
import { TEST_ADMIN_KEY } from "./env";

const BASE = "http://localhost:3000";
let ipCounter = 0;

/** IP unik per pemanggilan agar rate limit (in-memory) antar test tidak saling mengganggu. */
export function uniqueIp(): string {
  ipCounter += 1;
  return `10.${Math.floor(ipCounter / 65025) % 255}.${Math.floor(ipCounter / 255) % 255}.${(ipCounter % 255) + 1}`;
}

export const adminHeaders = (extra: Record<string, string> = {}) => ({
  "x-admin-key": TEST_ADMIN_KEY,
  ...extra,
});

export function jsonRequest(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request(`${BASE}${path}`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export function getRequest(path: string, headers: Record<string, string> = {}): Request {
  return new Request(`${BASE}${path}`, { method: "GET", headers });
}

export function formRequest(
  method: string,
  path: string,
  form: FormData,
  headers: Record<string, string> = {},
): Request {
  return new Request(`${BASE}${path}`, { method, headers, body: form });
}

/** Argumen kedua route handler dinamis Next.js (`params` berupa Promise). */
export const params = <T extends Record<string, string>>(value: T) => ({
  params: Promise.resolve(value),
});

export interface ApiBody {
  ok: boolean;
  data?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  error?: { code: string; message: string; fieldErrors?: Record<string, string[]> };
}

export async function readBody(res: Response): Promise<ApiBody> {
  return (await res.json()) as ApiBody;
}
