import Link from "next/link";
import { Bell, Box, Home, Inbox, List } from "lucide-react";
import type { Profile } from "@/lib/domain/types";
import { displayName } from "@/lib/services/auth";
import { DemoBanner } from "./DemoBanner";
import { ThemeToggle } from "./ThemeToggle";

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
  const initials =
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "U";

  return (
    <>
      <header className="on-dark sticky top-0 z-40 border-b border-white/10 bg-pine-deep/85 text-white shadow-lg shadow-pine-deep/10 backdrop-blur-xl">
        <div className="container-page flex min-h-16 items-center gap-4 lg:gap-6">
          <Link
            href="/"
            className="group flex min-h-11 items-center gap-2.5 rounded-xl font-serif text-xl font-bold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-sage/30 to-lake/20 text-sage shadow-inner transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
              <Box className="h-5 w-5" aria-hidden="true" />
            </span>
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

          <div className="ml-auto flex shrink-0 items-center gap-2.5 lg:ml-0">
            <ThemeToggle />

            <Link
              href="/notifikasi"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-all duration-200 hover:bg-white/20"
              aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ""}`}
              aria-current={active === "notifikasi" ? "page" : undefined}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  className="pulse-badge absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-pine-deep bg-sand px-1 text-[11px] font-bold text-pine-deep shadow-xs"
                  aria-hidden="true"
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/profil"
              className="group flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/10 p-1 pr-1 xl:pr-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/20"
              aria-label={`Profil saya: ${name}`}
              aria-current={active === "profil" ? "page" : undefined}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand font-serif text-xs font-bold text-pine-deep shadow-xs transition-transform duration-200 group-hover:scale-105">
                {initials}
              </span>
              <span className="hidden max-w-[120px] truncate xl:inline">{name}</span>
            </Link>
          </div>
        </div>
      </header>

      {isDemo && <DemoBanner />}

      {hero}

      <main id="main" tabIndex={-1} className="container-page relative z-10 py-6 md:py-10">
        {children}
      </main>

      <footer className="on-dark relative z-10 mt-14 overflow-hidden border-t border-sage/25 bg-pine-deep pb-28 pt-8 text-mist lg:pb-8">
        <div className="container-page flex flex-col items-start justify-between gap-4 text-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-sage">
              <Box className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-serif text-base font-bold text-white">BorrowMate</p>
              <p className="text-xs text-mist/75">Sirkulasi barang antar mahasiswa kampus</p>
            </div>
          </div>
          <p className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-mist/90 backdrop-blur-xs">
            Pinjam &amp; pinjamkan dengan aman · Kampus Terhubung
          </p>
        </div>
      </footer>

      <nav
        aria-label="Navigasi utama (layar kecil)"
        className="on-dark fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-white/15 bg-pine-deep/90 p-1 shadow-2xl shadow-pine-deep/30 backdrop-blur-xl lg:hidden"
      >
        <div className="flex gap-1">
          <Link className="tab" href="/" aria-current={active === "katalog" ? "page" : undefined}>
            <Home className="h-5 w-5" aria-hidden="true" />
            Katalog
          </Link>
          <Link
            className="tab"
            href="/barang-saya"
            aria-current={active === "barang" ? "page" : undefined}
          >
            <Box className="h-5 w-5" aria-hidden="true" />
            Barang saya
          </Link>
          <Link
            className="tab"
            href="/permintaan-masuk"
            aria-current={active === "permintaan" ? "page" : undefined}
          >
            <Inbox className="h-5 w-5" aria-hidden="true" />
            Permintaan
          </Link>
          <Link
            className="tab"
            href="/peminjaman"
            aria-current={active === "peminjaman" ? "page" : undefined}
          >
            <List className="h-5 w-5" aria-hidden="true" />
            Pinjaman
          </Link>
        </div>
      </nav>
    </>
  );
}
