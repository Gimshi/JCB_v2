"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Phone } from "lucide-react";
import MemberCardTemplate from "@/components/shared/MemberCardTemplate";

const schema = z.object({
  fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
  birthPlace: z.string().trim().min(2, "Tempat lahir wajib diisi."),
  birthDate: z.string().min(1, "Tanggal lahir wajib diisi."),
  phone: z
    .string()
    .trim()
    .regex(
      /^(08|628|\+628)\d{8,12}$/,
      "Gunakan format nomor WhatsApp aktif (contoh: 081234567890 atau 6281234567890)."
    ),
  address: z.string().trim().min(8, "Alamat lengkap minimal 8 karakter."),
});

type FormValues = z.infer<typeof schema>;

export default function MemberRegistrationForm() {
  const [submittedData, setSubmittedData] = useState<(FormValues & { reqCode: string }) | null>(
    null
  );
  const [submissionCount, setSubmissionCount] = useState(1);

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
      birthPlace: "",
      birthDate: "",
      phone: "",
      address: "",
    },
  });

  const liveValues = useWatch({ control });

  function onSubmit(values: FormValues) {
    const reqCode = `REQ-2026-${String(submissionCount).padStart(4, "0")}`;
    setSubmissionCount((c) => c + 1);
    setSubmittedData({ ...values, reqCode });
    reset();
  }

  const inputClass =
    "w-full rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left: Guidance + Live Mobile-Friendly Card Preview */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">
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
          <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">
            Pratinjau Desain Kartu
          </p>
          <MemberCardTemplate
            data={{
              fullName: submittedData?.fullName || liveValues.fullName || "",
              birthPlace: submittedData?.birthPlace || liveValues.birthPlace || "",
              birthDate: submittedData?.birthDate || liveValues.birthDate || "",
              cardNumber: submittedData ? submittedData.reqCode : "JCB-2026-XXXXX",
            }}
          />
          <p className="text-[11px] text-secondary text-center">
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
              <span className="text-[11px] text-secondary">
                <span className="text-red-700 font-bold">*</span> Wajib diisi
              </span>
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs font-semibold text-secondary">
                <span>
                  Tempat Lahir <span className="text-red-700">*</span>
                </span>
                <input
                  type="text"
                  placeholder="Contoh: Surabaya"
                  {...register("birthPlace")}
                  className={inputClass}
                />
                {errors.birthPlace && (
                  <span className="text-red-700 font-normal block">
                    {errors.birthPlace.message}
                  </span>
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
            </div>

            <label className="block space-y-1.5 text-xs font-semibold text-secondary">
              <span>
                Nomor WhatsApp Aktif <span className="text-red-700">*</span>
              </span>
              <div className="relative">
                <Phone className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="Contoh: 081234567890 atau 6281234567890"
                  {...register("phone")}
                  className={`${inputClass} pl-10`}
                />
              </div>
              <span className="text-[11px] font-normal text-secondary block">
                Format: awali dengan 08 atau 628 tanpa spasi/tanda hubung. Digunakan untuk pengiriman
                kartu digital.
              </span>
              {errors.phone && (
                <span className="text-red-700 font-normal block">{errors.phone.message}</span>
              )}
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-secondary">
              <span>
                Alamat Domisili Lengkap <span className="text-red-700">*</span>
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

            <button
              type="submit"
              className="w-full py-3 min-h-[46px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors"
            >
              Kirim Pengajuan Kartu Jemaat
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
