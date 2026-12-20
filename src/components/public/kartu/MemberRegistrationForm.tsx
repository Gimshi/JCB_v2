"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Phone } from "lucide-react";
import MemberCardTemplate from "@/components/shared/MemberCardTemplate";
import { normalizeWa } from "@/lib/phone";

const wibDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// Aturan WA sama persis dengan server (normalizeWa): spasi, tanda hubung, dan tanda kurung
// diabaikan, sehingga nomor yang ditempel dari kontak HP tidak ditolak keliru.
const schema = z.object({
  fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
  birthDate: z
    .string()
    .min(1, "Tanggal lahir wajib diisi.")
    .refine((v) => v <= wibDate.format(new Date()), "Tanggal lahir tidak boleh di masa depan."),
  address: z.string().trim().min(3, "Tempat tinggal minimal 3 karakter."),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => normalizeWa(v) !== null,
      "Nomor WhatsApp tidak valid. Awali dengan 08 atau +62, contoh: 0812-3456-7890."
    ),
  /** Honeypot anti-spam: input tersembunyi, harus tetap kosong. */
  website: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function MemberRegistrationForm() {
  const [submittedData, setSubmittedData] = useState<(FormValues & { reqCode: string }) | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      birthDate: "",
      address: "",
      phone: "",
      website: "",
    },
  });

  const liveValues = useWatch({ control });

  async function onSubmit(values: FormValues) {
    setSubmitError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/kartu-jemaat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.fullName,
          birthDate: values.birthDate,
          residence: values.address,
          waNumber: values.phone,
          website: values.website ?? "",
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { id: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setSubmitError(json.error?.message || "Gagal mengirim pengajuan kartu jemaat.");
        return;
      }

      setSubmittedData({ ...values, reqCode: json.data.id });
      reset();
    } catch {
      setSubmitError("Terjadi gangguan koneksi. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left: Guidance + Live Mobile-Friendly Card Preview */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-secondary">
            KEANGGOTAAN JEMAAT
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-primary leading-tight">
            Pendaftaran Kartu Jemaat
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Lengkapi seluruh kolom bertanda bintang (<span className="text-red-700 font-bold">*</span>
            ). Setelah diverifikasi pengurus, kartu jemaat digital akan diterbitkan dan dapat
            dikirim langsung ke nomor WhatsApp Anda.
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">
            Pratinjau Desain Kartu
          </p>
          <MemberCardTemplate
            data={{
              fullName: submittedData?.fullName || liveValues.fullName || "",
              birthDate: submittedData?.birthDate || liveValues.birthDate || "",
              address: submittedData?.address || liveValues.address || "",
              cardNumber: submittedData ? submittedData.reqCode : "2026-12-XX",
            }}
          />
          <p className="text-xs text-secondary text-center">
            Ukuran kartu proporsional (rasio ID standar) dan nyaman dibuka di layar HP.
          </p>
        </div>
      </div>

      {/* Right: Registration Form or Submitted Confirmation */}
      <div className="lg:col-span-7 bg-surface-container-lowest p-6 sm:p-8 rounded-2xl border border-outline-variant/40 shadow-sm">
        {submittedData ? (
          <div className="text-center space-y-4 py-6">
            <CheckCircle2 className="w-11 h-11 text-emerald-700 mx-auto" />
            <div className="space-y-1">
              <h2 className="font-serif text-2xl text-primary">Pengajuan Berhasil Dikirim</h2>
              <p className="text-xs text-secondary max-w-md mx-auto">
                Kode pengajuan Anda:{" "}
                <span className="font-mono font-semibold text-primary">
                  {submittedData.reqCode}
                </span>
                . Pengurus akan meninjau data dan mengirimkan kartu ke nomor WhatsApp{" "}
                <strong className="text-on-surface">{submittedData.phone}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubmittedData(null)}
              className="px-5 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold uppercase tracking-wider text-primary hover:bg-surface-container"
            >
              Daftarkan Anggota Lain
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="border-b border-outline-variant/30 pb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl text-primary">Formulir Data Jemaat</h2>
              <span className="text-xs text-secondary">
                <span className="text-red-700 font-bold">*</span> Wajib diisi
              </span>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <label className="block space-y-1.5 text-xs font-semibold text-secondary">
              <span>
                Nama Lengkap <span className="text-red-700">*</span>
              </span>
              <input
                type="text"
                placeholder="Sesuai KTP atau identitas resmi"
                {...register("fullName")}
                className={inputClass}
              />
              {errors.fullName && (
                <span className="text-red-700 font-normal block">{errors.fullName.message}</span>
              )}
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-secondary">
              <span>
                Tanggal Lahir <span className="text-red-700">*</span>
              </span>
              <input type="date" {...register("birthDate")} className={inputClass} />
              {errors.birthDate && (
                <span className="text-red-700 font-normal block">
                  {errors.birthDate.message}
                </span>
              )}
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-secondary">
              <span>
                Tempat Tinggal <span className="text-red-700">*</span>
              </span>
              <textarea
                rows={3}
                placeholder="Nama jalan, nomor rumah, kecamatan, dan kota"
                {...register("address")}
                className={inputClass}
              />
              {errors.address && (
                <span className="text-red-700 font-normal block">{errors.address.message}</span>
              )}
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-secondary">
              <span>
                Nomor WhatsApp Aktif <span className="text-red-700">*</span>
              </span>
              <div className="relative">
                <Phone className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="Contoh: 0812-3456-7890"
                  {...register("phone")}
                  className={`${inputClass} pl-10`}
                />
              </div>
              <span className="text-xs font-normal text-secondary block">
                Boleh memakai spasi atau tanda hubung, awali dengan 08 atau +62. Digunakan untuk
                pengiriman kartu jemaat.
              </span>
              {errors.phone && (
                <span className="text-red-700 font-normal block">{errors.phone.message}</span>
              )}
            </label>

            {/* Honeypot: disembunyikan dari pengguna dan pembaca layar, bot biasanya mengisinya */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 min-h-[46px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider disabled:opacity-50 hover:bg-primary-container transition-colors"
            >
              {submitting ? "Mengirim..." : "Kirim Pengajuan Kartu Jemaat"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
