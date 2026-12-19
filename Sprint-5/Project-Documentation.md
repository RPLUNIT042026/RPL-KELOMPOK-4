# Project Documentation — BorrowMate (Technical Reference)

Dokumentasi teknis ini merangkum arsitektur, struktur kode, skema basis data, endpoint API, serta panduan menjalankan dan men-deploy aplikasi **BorrowMate**.

---

## 1. Arsitektur & Teknologi

- **Framework:** Next.js 15 (App Router, TypeScript 5.7)
- **Styling & UI:** Tailwind CSS v4, `lucide-react`
- **Backend & Database:** Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security / RLS, dan PostgreSQL RPC)
- **Hosting Target:** Vercel (Frontend & Serverless Route Handlers) + Supabase Cloud

---

## 2. Skema Basis Data (`supabase/migrations/0001_borrowmate_schema.sql`)

### Daftar Tabel
1. `public.profiles` — Data profil pengguna, NIM, email, peran (`mahasiswa`/`admin`), dan status aktif.
2. `public.categories` — Kategori barang (diisi awal lewat `supabase/seed.sql`).
3. `public.items` — Data barang milik pengguna beserta status ketersediaan/aktif.
4. `public.item_images` — Metadata foto barang yang tersimpan di bucket Storage `item-images`.
5. `public.transactions` — Data transaksi peminjaman dan status state machine.
6. `public.transaction_events` — Log audit perpindahan status setiap transaksi.
7. `public.reviews` — Ulasan dan rating (1–5) setelah transaksi berstatus `selesai`.
8. `public.notifications` — Notifikasi dalam aplikasi untuk peminjam dan pemilik.

### Fungsi / RPC PostgreSQL Penting
- `public.is_admin_user()` — Helper RLS untuk mengecek peran admin.
- `public.create_borrow_request(...)` — Membuat pengajuan peminjaman secara atomik sekaligus mencegah bentrok jadwal.
- `public.apply_transaction_action(...)` — Menjalankan transisi state machine transaksi dengan penguncian baris (`SELECT ... FOR UPDATE`).
- `public.expire_stale_requests(p_days int DEFAULT 2)` — Membatalkan otomatis pengajuan `diajukan` yang melewati batas waktu.
- `public.set_updated_at()` — Trigger pembaruan timestamp `updated_at`.

---

## 3. Struktur Halaman & API Route Handlers

### Halaman Utama (App Router)
- **Publik / Auth:** `/`, `/masuk`, `/daftar`, `/barang/[id]`
- **Pengguna Terautentikasi:** `/profil`, `/barang/[id]/ajukan`, `/barang-saya`, `/barang-saya/tambah`, `/barang-saya/[id]/ubah`, `/peminjaman`, `/permintaan-masuk`, `/riwayat`, `/transaksi/[id]`, `/transaksi/[id]/ulasan`, `/notifikasi`
- **Admin:** `/admin-panel`, `/admin-panel/kategori`, `/admin-panel/moderasi`

### API Route Handlers (`src/app/api/`)
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/demo`
- **Profil:** `PATCH /api/profile`
- **Barang:** `GET/POST /api/items`, `GET/PATCH/DELETE /api/items/[id]`, `POST /api/items/[id]/toggle`
- **Transaksi:** `POST /api/transactions`, `POST /api/transactions/[id]/action`, `POST /api/transactions/[id]/review`
- **Notifikasi:** `POST /api/notifications/[id]/read`, `POST /api/notifications/read-all`
- **Admin:** `GET/POST /api/admin/categories`, `PATCH/DELETE /api/admin/categories/[id]`, `POST /api/admin/items/[id]/toggle`, `POST /api/admin/users/[id]/toggle`
- **Cron:** `POST /api/cron/expire-requests` (dilindungi header/secret `CRON_SECRET`)

---

## 4. Menjalankan Secara Lokal

```bash
cd Sprint-4/borrowmate-nextjs
npm install
npm run dev
```

Buka `http://localhost:3000`.  
Untuk verifikasi sebelum rilis:

```bash
npm run typecheck
npm run test:domain
npm run build
```

---

## 5. Panduan Deployment (Vercel + Supabase)

1. **Pastikan Database Supabase Siap**
   - Jalankan `supabase/migrations/0001_borrowmate_schema.sql` dan `supabase/seed.sql` di **Supabase SQL Editor**.
   - Pastikan **Authentication → Providers → Email** aktif.
2. **Deploy ke Vercel**
   - Hubungkan repository GitHub `RPL-Kelompok-4` ke [Vercel](https://vercel.com/).
   - Atur **Root Directory** ke `Sprint-4/borrowmate-nextjs`.
   - Tambahkan **Environment Variables** di Vercel sesuai `.env.local`:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `CRON_SECRET` *(untuk endpoint `/api/cron/expire-requests`)*
3. **Verifikasi Pasca-Deploy**
   - Buka URL produksi Vercel, uji login/demo, katalog, pengajuan, transaksi, dan pastikan tautan dapat diakses publik oleh dosen.
