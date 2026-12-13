"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Box, Sparkles } from "lucide-react";
import { AlertBanner } from "@/components/AlertBanner";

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
    <main id="main" className="container-page flex min-h-screen items-center justify-center py-10">
      <div className="card-catalog pop-in w-full max-w-md overflow-hidden border-t-4 border-t-pine p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-pine">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist text-pine shadow-xs">
              <Box className="float-soft h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-serif text-2xl font-bold leading-none">BorrowMate</span>
              <span className="text-xs font-medium text-pine-soft">Sirkulasi Kampus</span>
            </div>
          </div>
          <span className="rounded-full border border-pine-border/60 bg-mist/80 px-2.5 py-0.5 text-xs font-semibold text-pine">
            Kartu Anggota
          </span>
        </div>
        <h1 className="page-title text-2xl md:text-3xl">Masuk</h1>
        <p className="muted mt-1">Gunakan NIM atau email kampus Anda.</p>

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

        <div className="mt-4 border-t border-pine/15 pt-4">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading || demoLoading}
            className="btn btn-sand btn-block group"
          >
            <Sparkles className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" aria-hidden="true" />
            {demoLoading ? "Menyiapkan akun demo..." : "Masuk sebagai Akun Demo"}
          </button>
          <p className="muted mt-2 text-center text-xs">
            Langsung coba aplikasi tanpa daftar. Akun demo otomatis terhapus saat Anda keluar.
          </p>
        </div>

        <p className="muted mt-6 text-center text-sm">
          Belum punya akun?{" "}
          <Link href="/daftar" className="font-semibold text-lake-dark underline">
            Daftar di sini
          </Link>
        </p>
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
