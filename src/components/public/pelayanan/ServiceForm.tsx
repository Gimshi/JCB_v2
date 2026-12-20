"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { DEPARTMENT_OPTIONS } from "@/lib/departments";

type FieldErrors = Record<string, string[]>;

const inputClass =
  "w-full px-4 py-3 rounded-xl border border-outline-variant/40 bg-surface text-sm focus:outline-none focus:border-primary";
const labelClass = "block text-xs font-semibold uppercase text-secondary mb-1";

export default function ServiceForm({ onSuccess }: { onSuccess: () => void }) {
  const [values, setValues] = useState({
    fullName: "",
    waNumber: "",
    email: "",
    department: DEPARTMENT_OPTIONS[0].value as string,
    cgName: "",
    website: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/pelayanan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: { message?: string; fieldErrors?: FieldErrors };
      };
      if (!res.ok || !json.ok) {
        setError(json.error?.message || "Gagal mengirim formulir.");
        setFieldErrors(json.error?.fieldErrors ?? {});
        return;
      }
      onSuccess();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const err = (k: string) =>
    fieldErrors[k]?.[0] ? <p className="mt-1 text-xs text-red-700">{fieldErrors[k][0]}</p> : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Honeypot: disembunyikan dari pengguna, bot biasanya mengisinya */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={set("website")}
        />
      </div>

      <div>
        <label htmlFor="svc-name" className={labelClass}>Nama Lengkap Sesuai KTP</label>
        <input id="svc-name" required value={values.fullName} onChange={set("fullName")} placeholder="Contoh: Daniel Setiawan" className={inputClass} />
        {err("fullName")}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="svc-wa" className={labelClass}>Nomor WhatsApp</label>
          <input id="svc-wa" type="tel" required value={values.waNumber} onChange={set("waNumber")} placeholder="081234567890" className={inputClass} />
          {err("waNumber")}
        </div>
        <div>
          <label htmlFor="svc-email" className={labelClass}>Email</label>
          <input id="svc-email" type="email" required value={values.email} onChange={set("email")} placeholder="nama@email.com" className={inputClass} />
          {err("email")}
        </div>
      </div>

      <div>
        <label htmlFor="svc-dept" className={labelClass}>Pilih Departemen yang Diminati</label>
        <select id="svc-dept" value={values.department} onChange={set("department")} className={inputClass}>
          {DEPARTMENT_OPTIONS.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
        {err("department")}
      </div>

      <div>
        <label htmlFor="svc-cg" className={labelClass}>Kelompok Sel</label>
        <input id="svc-cg" value={values.cgName} onChange={set("cgName")} placeholder="Nama kelompok sel / pemimpin kelompok Anda saat ini" className={inputClass} />
        {err("cgName")}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-4 rounded-full bg-primary text-on-primary text-xs font-semibold uppercase tracking-widest hover:bg-surface-variant hover:text-on-surface transition-all shadow-md mt-4 disabled:opacity-50"
      >
        {submitting ? "Mengirim..." : "Kirim Formulir Komitmen Pelayanan"}
      </button>
    </form>
  );
}
