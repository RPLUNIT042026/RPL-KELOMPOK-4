"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Box, CheckCircle2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { AlertBanner } from "@/components/AlertBanner";
import { Hero3DCanvas } from "@/components/Hero3DCanvas";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";
  const registered = searchParams.get("registered") === "1";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors ?? { form: data.error ?? "Gagal masuk." });
        return;
      }
      router.push(nextUrl.startsWith("/") ? nextUrl : "/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setDemoLoading(true);
    setErrors({});
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setErrors({ form: data.error ?? "Gagal masuk sebagai akun demo." });
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setDemoLoading(false);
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
              Pinjam &amp; berbagi perlengkapan kampus jadi lebih mudah.
            </h2>
            <ul className="space-y-2 text-sm text-white/85">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>Katalog barang terkurasi antar mahasiswa</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>Status transaksi transparan &amp; terjadwal</span>
              </li>
              <li className="flex items-center gap-2">
                <Users className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>Terhubung langsung via WhatsApp kampus</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Panel kanan: Form Masuk */}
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
            <span className="rounded-full border border-pine-border/40 bg-mist px-3 py-1 text-xs font-semibold text-pine">
              Kartu Anggota
            </span>
          </div>

          <div className="hidden items-center justify-between lg:mb-4 lg:flex">
            <span className="rounded-full border border-pine-border/40 bg-mist/90 px-3 py-1 text-xs font-semibold text-pine">
              Kartu Anggota Kampus
            </span>
          </div>

          <h1 className="page-title text-2xl md:text-3xl">Masuk</h1>
          <p className="muted mt-1 text-sm">Gunakan NIM atau email kampus Anda untuk melanjutkan.</p>

          {registered && (
            <div className="mt-4">
              <AlertBanner
                variant="success"
                message="Registrasi berhasil. Silakan masuk dengan akun Anda."
              />
            </div>
          )}

          {errors.form && (
            <div className="mt-4">
              <AlertBanner variant="error" message={errors.form} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="identifier" className="field-label">
                NIM atau Email
              </label>
              <input
                id="identifier"
                type="text"
                className={`field-input ${errors.identifier ? "field-input-error" : ""}`}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Contoh: 2301001001 atau nama@kampus.ac.id"
                required
              />
              {errors.identifier && <p className="field-error">{errors.identifier}</p>}
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                className={`field-input ${errors.password ? "field-input-error" : ""}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading || demoLoading} className="btn btn-primary btn-block">
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <div className="mt-5 border-t border-pine/10 pt-5">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading || demoLoading}
              className="btn btn-sand btn-block group"
            >
              <Sparkles
                className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                aria-hidden="true"
              />
              {demoLoading ? "Menyiapkan akun demo..." : "Masuk sebagai Akun Demo"}
            </button>
            <p className="muted mt-2 text-center text-xs">
              Langsung coba aplikasi tanpa daftar. Akun demo otomatis terhapus saat Anda keluar.
            </p>
          </div>

          <p className="muted mt-6 text-center text-sm">
            Belum punya akun?{" "}
            <Link href="/daftar" className="font-semibold text-lake-dark underline underline-offset-4">
              Daftar di sini
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
