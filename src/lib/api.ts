import { ZodError } from "zod";

export type FieldErrors = Record<string, string[]>;

export interface ApiError {
  code: string;
  message: string;
  fieldErrors?: FieldErrors;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

export function ok<T>(data: T, status = 200): Response {
  return Response.json({ ok: true, data } satisfies ApiResult<T>, { status });
}

export function fail(code: string, message: string, status: number, fieldErrors?: FieldErrors): Response {
  const error: ApiError = fieldErrors ? { code, message, fieldErrors } : { code, message };
  return Response.json({ ok: false, error } satisfies ApiResult<never>, { status });
}

export function zodFieldErrors(err: ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_";
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

export function validationFail(err: ZodError): Response {
  return fail("VALIDATION_ERROR", "Data tidak valid.", 400, zodFieldErrors(err));
}

/** Baca body JSON dengan aman; kembalikan undefined jika bukan JSON valid. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

/** Penanganan error tak terduga: jangan bocorkan detail internal ke client. */
export function serverError(err: unknown): Response {
  console.error("[api]", err);
  return fail("INTERNAL_ERROR", "Terjadi kesalahan pada server.", 500);
}
