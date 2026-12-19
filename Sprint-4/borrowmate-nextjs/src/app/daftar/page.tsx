"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import { AlertBanner } from "@/components/AlertBanner";
import { Hero3DCanvas } from "@/components/Hero3DCanvas";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: "", nim: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors ?? { form: data.error ?? "Gagal mendaftar." });
        return;
      }
      router.push("/masuk?registered=1");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main" className="container-page flex min-h-screen items-center justify-center py-8 lg:py-12">
      <div className="pop-in grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-2xl shadow-pine-deep/15 backdrop-blur-xl lg:grid-cols-12">
        {/* Panel kiri: Showcase 3D Interaktif */}
        <div className="on-dark relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#132822] via-pine-deep to-pine p-8 text-white lg:col-span-6 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-sage/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-lake/20 blur-3xl"
          />

          <div className="relative z-10 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-sage">
              <Box className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-serif text-xl font-bold leading-none">BorrowMate</span>
              <span className="text-xs text-white/70">Sirkulasi Kampus</span>
            </div>
          </div>

          <div className="relative z-10 my-4 flex h-64 w-full items-center justify-center">
            <Hero3DCanvas className="h-full w-full" size="lg" />
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="font-serif text-2xl font-bold leading-snug">
              Bergabung dengan komunitas peminjaman mahasiswa.
            </h2>
            <ul className="space-y-2 text-sm text-white/85">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>Tawarkan barang yang jarang dipakai di kos</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>Riwayat peminjaman &amp; ulasan terpercaya</span>
              </li>
              <li className="flex items-center gap-2">
                <Users className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>Gratis untuk seluruh mahasiswa aktif</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Panel kanan: Form Daftar */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5 text-pine">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist text-pine shadow-xs">
                <Box className="float-soft h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <span className="block font-serif text-2xl font-bold leading-none">BorrowMate</span>
                <span className="text-xs font-medium text-pine-soft">Sirkulasi Kampus</span>
              </div>
            </div>
            <span className="rounded-full border border-pine-border/40 bg-sand/70 px-3 py-1 text-xs font-semibold text-pine">
              Registrasi
            </span>
          </div>

          <div className="hidden items-center justify-between lg:mb-4 lg:flex">
            <span className="rounded-full border border-pine-border/40 bg-sand/75 px-3 py-1 text-xs font-semibold text-pine">
              Registrasi Mahasiswa
            </span>
          </div>

          <h1 className="page-title text-2xl md:text-3xl">Daftar Akun</h1>
          <p className="muted mt-1 text-sm">
            Buat akun mahasiswa untuk meminjam dan meminjamkan barang.
          </p>

          {errors.form && (
            <div className="mt-4">
              <AlertBanner variant="error" message={errors.form} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="full_name" className="field-label">
                Nama lengkap
              </label>
              <input
                id="full_name"
                type="text"
                className={`field-input ${errors.full_name ? "field-input-error" : ""}`}
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Nama sesuai KTM"
                required
              />
              {errors.full_name && <p className="field-error">{errors.full_name}</p>}
            </div>

            <div>
              <label htmlFor="nim" className="field-label">
                NIM
              </label>
              <input
                id="nim"
                type="text"
                inputMode="numeric"
                className={`field-input ${errors.nim ? "field-input-error" : ""}`}
                value={form.nim}
                onChange={(e) => setForm({ ...form, nim: e.target.value })}
                placeholder="Contoh: 2301001001"
                required
              />
              {errors.nim && <p className="field-error">{errors.nim}</p>}
            </div>

            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className={`field-input ${errors.email ? "field-input-error" : ""}`}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@kampus.ac.id"
                required
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                className={`field-input ${errors.password ? "field-input-error" : ""}`}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <p className="field-help">Minimal 8 karakter.</p>
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-block">
              {loading ? "Mendaftarkan..." : "Daftar"}
            </button>
          </form>

          <p className="muted mt-6 text-center text-sm">
            Sudah punya akun?{" "}
            <Link href="/masuk" className="font-semibold text-lake-dark underline underline-offset-4">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
