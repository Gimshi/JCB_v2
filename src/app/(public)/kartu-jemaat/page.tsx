"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";

const schema = z.object({
  fullName: z.string().min(3, "Nama minimal 3 karakter"),
  birthPlace: z.string().min(2, "Tempat lahir wajib diisi"),
  birthDate: z.string().min(1, "Tanggal lahir wajib diisi"),
  phone: z.string().regex(/^0\d{9,13}$/, "Nomor HP tidak valid (contoh 081234567890)"),
  address: z.string().min(5, "Alamat wajib diisi"),
});

type FormValues = z.infer<typeof schema>;

const FIELDS: { name: keyof FormValues; label: string; type?: string }[] = [
  { name: "fullName", label: "Nama Lengkap" },
  { name: "birthPlace", label: "Tempat Lahir" },
  { name: "birthDate", label: "Tanggal Lahir", type: "date" },
  { name: "phone", label: "Nomor HP", type: "tel" },
  { name: "address", label: "Alamat" },
];

export default function KartuJemaatPage() {
  const [sentCode, setSentCode] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  function onSubmit() {
    // Mockup: tidak ada pengiriman ke server.
    setSentCode(`REQ-${Date.now().toString().slice(-6)}`);
    reset();
  }

  return (
    <div className="w-full bg-surface py-6 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-secondary">KARTU JEMAAT</span>
          <h1 className="font-serif text-4xl sm:text-5xl text-primary">Daftarkan Diri Sebagai Anggota Jemaat</h1>
          <p className="text-sm text-secondary max-w-xl leading-relaxed">
            Isi formulir berikut. Setelah pengajuanmu disetujui pengurus, kartu jemaat atas namamu akan diterbitkan secara otomatis.
          </p>
        </div>

        <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-2xl border border-outline-variant/30 shadow-sm">
          {sentCode ? (
            <div className="text-center space-y-3 py-6">
              <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto" />
              <h2 className="font-serif text-2xl text-primary">Pengajuan Terkirim</h2>
              <p className="text-xs text-secondary">
                Kode pengajuan: <span className="font-mono">{sentCode}</span>. Mohon tunggu persetujuan pengurus.
              </p>
              <button
                type="button"
                onClick={() => setSentCode(null)}
                className="px-5 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold uppercase tracking-wider text-primary"
              >
                Isi Form Lagi
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {FIELDS.map((f) => (
                <label key={f.name} className="block space-y-1 text-xs font-semibold text-secondary">
                  {f.label}
                  <input
                    type={f.type ?? "text"}
                    {...register(f.name)}
                    className="w-full rounded-xl border border-outline-variant/50 p-3 text-sm"
                  />
                  {errors[f.name] && <span className="text-red-700 font-normal">{errors[f.name]?.message}</span>}
                </label>
              ))}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
              >
                Kirim Pengajuan
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
