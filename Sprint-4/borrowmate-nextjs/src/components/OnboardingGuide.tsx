"use client";

import { useEffect, useState } from "react";
import { CalendarCheck2, Handshake, Search, Sparkles, X } from "lucide-react";

const STORAGE_KEY = "borrowmate-onboarding-dismissed";

export function OnboardingGuide() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") {
        setVisible(false);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function handleDismiss() {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }

  if (!visible) return null;

  return (
    <section
      aria-label="Panduan singkat peminjaman"
      className="glass-panel pop-in relative mb-6 overflow-hidden p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sage/35 text-pine">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="font-serif text-base font-bold text-pine sm:text-lg">
            Cara Kerja BorrowMate dalam 3 Langkah
          </h2>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Tutup panduan singkat"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-pine-border/35 bg-white/70 px-3 py-1 text-xs font-semibold text-pine-soft transition-colors hover:bg-white hover:text-pine"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Tutup
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-3 rounded-xl border border-pine/10 bg-mist/60 p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pine font-serif text-sm font-bold text-white shadow-xs">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-pine">1. Cari Barang</p>
            <p className="muted mt-0.5 text-xs leading-relaxed">
              Temukan perlengkapan kampus yang tersedia di katalog.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-pine/10 bg-mist/60 p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lake-dark font-serif text-sm font-bold text-white shadow-xs">
            <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-pine">2. Ajukan Tanggal</p>
            <p className="muted mt-0.5 text-xs leading-relaxed">
              Pilih durasi peminjaman dan tunggu konfirmasi pemilik.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-pine/10 bg-mist/60 p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pine-mid font-serif text-sm font-bold text-white shadow-xs">
            <Handshake className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-pine">3. Ambil &amp; Kembalikan</p>
            <p className="muted mt-0.5 text-xs leading-relaxed">
              Koordinasi lewat WhatsApp lalu beri ulasan setelah selesai.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
