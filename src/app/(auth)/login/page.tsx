"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";
import BrandLogo from "@/components/shared/BrandLogo";
import { loginAction } from "@/actions/auth.actions";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await loginAction({ email, password });
      if (!res.ok) {
        setError(res.error.message);
        return;
      }
      router.replace(res.data.redirectTo);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <BrandLogo size={72} rounded="full" className="mx-auto mb-4 ring-1 ring-outline-variant/40 shadow-lg" />
        <h2 className="font-serif text-3xl font-normal text-primary">Portal Internal Gereja</h2>
        <p className="mt-1 text-xs uppercase tracking-widest text-secondary font-semibold">
          Masuk untuk Pengurus JCB Permata
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-surface-container-lowest py-8 px-6 shadow-xl rounded-3xl border border-outline-variant/30 sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
                Alamat Email Pengurus
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@jcbpermata.org"
                  className="w-full px-4 py-3 pl-10 rounded-xl border border-outline-variant/40 bg-surface text-sm focus:outline-none focus:border-primary"
                />
                <Mail className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pl-10 rounded-xl border border-outline-variant/40 bg-surface text-sm focus:outline-none focus:border-primary"
                />
                <Lock className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !email || !password}
              className="w-full py-3.5 rounded-full bg-primary text-on-primary text-xs font-semibold uppercase tracking-widest hover:bg-surface-variant hover:text-on-surface transition-all shadow-md flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <span>{submitting ? "Memproses..." : "Masuk ke Dashboard"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-outline-variant/20 text-center">
            <Link href="/" className="text-xs font-medium text-secondary hover:text-primary transition-colors">
              ← Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
