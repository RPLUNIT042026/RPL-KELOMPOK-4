import Link from "next/link";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Hero } from "@/components/Hero";
import { ItemCard } from "@/components/ItemCard";
import { OnboardingGuide } from "@/components/OnboardingGuide";
import { requirePageUser } from "@/lib/services/auth";
import { getCatalogData, getUnreadNotificationCount } from "@/lib/services/queries";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; tersedia?: string }>;
}) {
  const user = await requirePageUser();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const categoryId = sp.kategori ? Number(sp.kategori) || null : null;
  const onlyAvailable = sp.tersedia === "1";

  const [unreadCount, { items, categories }] = await Promise.all([
    getUnreadNotificationCount(user.id),
    getCatalogData({ q, categoryId, onlyAvailable }),
  ]);

  const hasFilter = Boolean(q || categoryId || onlyAvailable);

  return (
    <AppShell
      user={user}
      unreadCount={unreadCount}
      active="katalog"
      hero={
        <Hero
          eyebrow="Sirkulasi Kampus"
          title="Katalog Barang"
          subtitle="Temukan perlengkapan kuliah, kamera, hingga alat praktikum yang sedang ditawarkan oleh sesama mahasiswa."
          show3D
          actions={
            <Link href="/barang-saya/tambah" className="btn btn-sand">
              <Plus className="h-5 w-5" aria-hidden="true" />
              Tambah barang
            </Link>
          }
        />
      }
    >
      <OnboardingGuide />

      <form
        method="GET"
        action="/"
        className="glass-panel mb-6 grid gap-3 p-4 md:grid-cols-12 md:items-center"
      >
        <div className="md:col-span-5">
          <label htmlFor="q" className="sr-only">
            Cari barang
          </label>
          <div className="relative">
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Cari nama atau deskripsi barang..."
              className="field-input pl-11"
            />
            <Search
              className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-pine-soft"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="kategori" className="sr-only">
            Kategori
          </label>
          <select
            id="kategori"
            name="kategori"
            defaultValue={categoryId ? String(categoryId) : ""}
            className="field-input"
          >
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center md:col-span-2">
          <label className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-pine-border/50 bg-white/80 px-3 text-sm font-medium text-pine transition-colors hover:bg-white">
            <input
              type="checkbox"
              name="tersedia"
              value="1"
              defaultChecked={onlyAvailable}
              className="h-4 w-4 accent-pine"
            />
            <span>Hanya tersedia</span>
          </label>
        </div>

        <div className="flex gap-2 md:col-span-2">
          <button type="submit" className="btn btn-primary w-full">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Cari
          </button>
          {hasFilter && (
            <Link href="/" className="btn btn-secondary">
              Reset
            </Link>
          )}
        </div>
      </form>

      {items.length === 0 ? (
        <EmptyState
          title={hasFilter ? "Tidak ada barang yang cocok" : "Katalog masih kosong"}
          description={
            hasFilter
              ? "Coba ubah kata kunci atau filter kategori."
              : "Belum ada barang yang ditawarkan. Tambahkan barang Anda sendiri!"
          }
          actionHref={hasFilter ? "/" : "/barang-saya/tambah"}
          actionLabel={hasFilter ? "Lihat semua barang" : "Tambah barang"}
        />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-pine-soft">
            <span className="inline-flex items-center gap-2 rounded-full border border-pine-border/30 bg-white/75 px-3.5 py-1 backdrop-blur-xs">
              Menampilkan <strong className="text-pine">{items.length}</strong> barang
              {hasFilter ? " sesuai filter" : " di katalog kampus"}
            </span>
          </div>
          <div className="stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} viewerId={user.id} />
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}
