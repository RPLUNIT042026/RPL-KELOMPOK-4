"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Sparkles } from "lucide-react";

export function DemoBanner() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleExitDemo() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/masuk");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-b border-pine-border/30 bg-gradient-to-r from-sand/95 via-sand to-mist/90 text-pine backdrop-blur-sm">
      <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
        <p className="flex items-center gap-2 font-medium">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-pine shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>
            Anda sedang memakai <strong>Akun Demo</strong>. Data akun ini otomatis dihapus saat
            keluar.
          </span>
        </p>
        <button
          type="button"
          onClick={handleExitDemo}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pine/25 bg-white/90 px-3.5 py-1 text-xs font-semibold text-pine shadow-2xs transition-all hover:bg-white hover:shadow-sm"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          {loading ? "Menghapus..." : "Keluar & Hapus Demo"}
        </button>
      </div>
    </div>
  );
}
