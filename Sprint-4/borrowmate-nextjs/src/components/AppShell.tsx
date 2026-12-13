import Link from "next/link";
import { Bell, Box, Home, Inbox, List, User } from "lucide-react";
import type { Profile } from "@/lib/domain/types";
import { displayName } from "@/lib/services/auth";
import { DemoBanner } from "./DemoBanner";

export type ActiveNav =
  | "katalog"
  | "barang"
  | "permintaan"
  | "peminjaman"
  | "riwayat"
  | "admin"
  | "notifikasi"
  | "profil";

interface AppShellProps {
  user: Profile;
  unreadCount: number;
  active: ActiveNav;
  hero?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ user, unreadCount, active, hero, children }: AppShellProps) {
  const name = displayName(user);
  const isDemo = user.email.endsWith("@demo.borrowmate.local");

  return (
    <>
      <header className="on-dark sticky top-0 z-40 bg-pine-deep text-white shadow-md">
        <div className="container-page flex min-h-16 items-center gap-4 lg:gap-6">
          <Link
            href="/"
            className="group flex min-h-11 items-center gap-2.5 rounded-lg font-serif text-xl font-bold text-white"
          >
            <Box className="float-soft h-7 w-7 text-sage transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" aria-hidden="true" />
            <span>BorrowMate</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden flex-1 items-center gap-1 lg:flex">
            <Link className="nav-link" href="/" aria-current={active === "katalog" ? "page" : undefined}>
              Katalog
            </Link>
            <Link
              className="nav-link"
              href="/barang-saya"
              aria-current={active === "barang" ? "page" : undefined}
            >
              Barang saya
            </Link>
            <Link
              className="nav-link"
              href="/permintaan-masuk"
              aria-current={active === "permintaan" ? "page" : undefined}
            >
              Permintaan masuk
            </Link>
            <Link
              className="nav-link"
              href="/peminjaman"
              aria-current={active === "peminjaman" ? "page" : undefined}
            >
              Peminjaman saya
            </Link>
            <Link
              className="nav-link"
              href="/riwayat"
              aria-current={active === "riwayat" ? "page" : undefined}
            >
              Riwayat
            </Link>
            {user.role === "admin" && (
              <Link
                className="nav-link"
                href="/admin-panel"
                aria-current={active === "admin" ? "page" : undefined}
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
            <Link
              href="/notifikasi"
              className="btn btn-sand relative w-11 px-0"
              aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ""}`}
              aria-current={active === "notifikasi" ? "page" : undefined}
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  className="pulse-badge absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-pine bg-white px-1 text-xs font-bold text-pine"
                  aria-hidden="true"
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/profil"
              className="btn btn-sand w-11 shrink-0 whitespace-nowrap px-0 xl:w-auto xl:px-5"
              aria-label={`Profil saya: ${name}`}
              aria-current={active === "profil" ? "page" : undefined}
            >
              <User className="h-5 w-5" aria-hidden="true" />
              <span className="hidden xl:inline">{name}</span>
            </Link>
          </div>
        </div>
      </header>

      {isDemo && <DemoBanner />}

      {hero}

      <main id="main" tabIndex={-1} className="container-page py-6 md:py-10">
        {children}
      </main>

      <footer className="on-dark relative mt-10 overflow-hidden border-t-4 border-sage/70 bg-pine-deep pb-24 pt-8 text-mist lg:pb-8">
        <div className="container-page flex flex-col items-start justify-between gap-3 text-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sage/40 bg-pine text-sage">
              <Box className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-serif text-base font-bold text-white">BorrowMate</p>
              <p className="text-xs text-mist/80">Sirkulasi barang antar mahasiswa kampus</p>
            </div>
          </div>
          <p className="rounded-full border border-sage/30 bg-pine/60 px-3.5 py-1 text-xs text-mist/90">
            Pinjam &amp; pinjamkan dengan aman · Next.js + Supabase
          </p>
        </div>
      </footer>

      <nav
        aria-label="Navigasi utama (layar kecil)"
        className="on-dark fixed inset-x-0 bottom-0 z-40 border-t-2 border-sage bg-pine-deep lg:hidden"
      >
        <div className="flex">
          <Link className="tab" href="/" aria-current={active === "katalog" ? "page" : undefined}>
            <Home className="h-6 w-6" aria-hidden="true" />
            Katalog
          </Link>
          <Link
            className="tab"
            href="/barang-saya"
            aria-current={active === "barang" ? "page" : undefined}
          >
            <Box className="h-6 w-6" aria-hidden="true" />
            Barang saya
          </Link>
          <Link
            className="tab"
            href="/permintaan-masuk"
            aria-current={active === "permintaan" ? "page" : undefined}
          >
            <Inbox className="h-6 w-6" aria-hidden="true" />
            Permintaan
          </Link>
          <Link
            className="tab"
            href="/peminjaman"
            aria-current={active === "peminjaman" ? "page" : undefined}
          >
            <List className="h-6 w-6" aria-hidden="true" />
            Pinjaman
          </Link>
        </div>
      </nav>
    </>
  );
}
