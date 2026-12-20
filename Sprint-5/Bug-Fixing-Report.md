# Bug Fixing Report — BorrowMate (Sprint 5)

**Periode:** Finalisasi Sprint 4 → Sprint 5 (Desember 2026)  
**Target Aplikasi:** `Sprint-4/borrowmate-nextjs`

---

## Daftar Temuan & Perbaikan

| ID | Kategori | Deskripsi Masalah | Penyebab | Solusi / Perbaikan | Status |
|----|----------|-------------------|----------|--------------------|--------|
| **BUG-01** | Routing & File System (Windows/Git) | Beberapa folder dynamic route Next.js sebelumnya tersimpan dengan encoding `%5Bid%5D` (`%5Bid%5D` alih-alih `[id]`), yang berisiko menyebabkan ketidaksesuaian route pada sistem file/deployment. | Perbedaan encoding nama folder saat upload/sinkronisasi file. | Menormalisasi seluruh folder route dinamis menjadi `[id]` (pada `src/app/barang/[id]`, `src/app/barang-saya/[id]`, `src/app/transaksi/[id]`, dan `src/app/api/.../[id]`). | **Resolved** |
| **BUG-02** | Type Safety & Build | Validasi kompilasi seluruh komponen UI baru (`Hero3DCanvas`, `OnboardingGuide`, `ThemeToggle`, `Tilt3DCard`, `ToastProvider`) dan route App Router. | Penambahan komponen interaktif & pembaruan tipe pada akhir Sprint 4. | Diverifikasi dengan `npm run typecheck` (`tsc --noEmit`) dan `npm run build` — seluruh 26 route dan 19 API handler lulus tanpa error. | **Resolved** |
| **BUG-03** | Konkurensi & Bentrok Jadwal | Potensi *race condition* ketika dua peminjam mengajukan barang yang sama pada tanggal beririsan secara bersamaan. | Pengecekan bentrok hanya di level aplikasi tidak cukup aman terhadap request paralel. | Menggunakan fungsi PostgreSQL atomik `create_borrow_request` dan `apply_transaction_action` dengan `SELECT ... FOR UPDATE`. | **Resolved** |
| **BUG-04** | Tooling / Linter | Menjalankan `npm run lint` (`next lint`) berhenti pada prompt interaktif karena konfigurasi ESLint belum tersedia di root `borrowmate-nextjs`. | Belum ada berkas `eslint.config.mjs` atau `.eslintrc.json`. | Dicatat sebagai tindak lanjut opsional sebelum integrasi CI/CD; verifikasi kualitas kode saat ini dijaga melalui `tsc --noEmit` dan `next build`. | **Open (Low / Tooling)** |

---

## Temuan Pengujian Black Box (19 Desember 2026)

| ID | Kategori | Deskripsi Masalah | Penyebab | Saran Perbaikan | Status |
|----|----------|-------------------|----------|-----------------|--------|
| **F-01** | Katalog & RLS (`BB-13e2`, `BB-13e3`) | Label *"Sedang dipinjam"* & filter *"Hanya tersedia"* tidak akurat bagi pengguna yang tidak terlibat transaksi (tetap terlihat tersedia). | `getCatalogData` & `getItemDetail` membaca `transactions` dengan klien pengguna, sedangkan RLS `transactions_select_involved_or_admin` membatasi baris hanya untuk pihak terkait/admin. | Hitung status `on_loan` melalui `service_role` (khusus `item_id`) atau view/RPC `SECURITY DEFINER`. | **Open (Medium)** |
| **F-02** | Routing / HTTP Status (`BB-13b`, `BB-17a`) | Pengalihan non-admin (`/admin-panel*`) dan halaman transaksi orang lain (`/transaksi/[id]`) dikirim dengan HTTP 200 (tidak ada kebocoran data). | Adanya `src/app/loading.tsx` menyebabkan streaming sehingga `redirect()`/`notFound()` berjalan setelah header HTTP 200 terkirim. | Cek peran/kepemilikan di `middleware.ts` atau `layout.tsx`, atau pindahkan `loading.tsx` ke level segmen tertentu. | **Open (Low / Catatan)** |
| **F-03** | Sinkronisasi Dokumen & UI (`BB-15e`) | Ulasan tersimpan dan tampil di `/profil`, namun tidak tampil di halaman detail barang `/barang/[id]`. | Ketidaksinkronan antara `User-Manual.md`/`Final-Testing-Report.md` (menyebut ulasan di detail barang) dan implementasi UI (mengacu mockup M03 di `/profil`). | Samakan dokumentasi dengan perilaku aplikasi (`/profil`), atau tambahkan daftar ulasan pemilik pada `/barang/[id]`. | **Open (Low)** |

---

## Bukti Verifikasi Setelah Perbaikan

1. `npm run typecheck` → **Exit code 0** (tidak ada error TypeScript).
2. `npm run test:domain` → **2/2 tests passed**.
3. `npm run build` → **Exit code 0** (`Compiled successfully in 8.8s`, 26/26 halaman ter-generate).
