# Final Testing Report — BorrowMate (Sprint 5)

**Tanggal Pengujian:** 19 Desember 2026  
**Target Aplikasi:** `Sprint-4/borrowmate-nextjs` (Next.js 15.5.29 + TypeScript + Supabase)  
**Metode Pengujian:** Automated Technical Verification + **Black Box Testing (Manual / UAT)**

---

## 1. Pengujian Teknis Otomatis (Sudah Selesai)

Pengujian berikut telah dijalankan langsung pada direktori `Sprint-4/borrowmate-nextjs`:

| No | Jenis Pengujian | Perintah | Hasil | Keterangan |
|----|---|---|---|---|
| 1 | **Type Checking** | `npm run typecheck` (`tsc --noEmit`) | **PASS** (exit 0) | Seluruh tipe TypeScript valid tanpa error. |
| 2 | **Domain Unit Test** | `npm run test:domain` (`node --test tests/*.test.mjs`) | **PASS** (2/2) | Menguji alur state machine peminjaman dan aturan peran pembatalan/penolakan. |
| 3 | **Production Build** | `npm run build` (`next build`) | **PASS** (exit 0) | 26/26 halaman, 19 API route handlers, dan `middleware.ts` terkompilasi dalam 8.8s. |
| 4 | **Linter** | `npm run lint` (`next lint`) | **Catatan Tooling** | Memerlukan file konfigurasi ESLint agar berjalan non-interaktif. |

---

## 2. Pengujian Black Box (Black Box Testing)

> **Petunjuk Pengisian Manual:**  
> Jalankan aplikasi (`npm run dev` di lokal atau buka URL Vercel), lakukan setiap skenario di bawah ini dari sisi pengguna, lalu ubah kolom **Hasil Aktual** dan **Status** (`PASS` / `FAIL`).

### A. Modul Autentikasi & Profil
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-01** | Register (`/daftar`) | Mendaftar akun mahasiswa baru | Nama, NIM unik, Email valid, Password | Akun berhasil dibuat, profil tersimpan, dan diarahkan ke sistem | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-02** | Login (`/masuk`) | Masuk menggunakan NIM atau Email yang terdaftar | NIM/Email & Password valid | Berhasil login dan masuk ke beranda `/` | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-03** | Login Negatif | Masuk dengan password salah atau akun yang dinonaktifkan admin | Password salah / akun `is_active = false` | Login ditolak dengan pesan error yang sesuai | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-04** | Mode Demo (`/masuk`) | Masuk menggunakan tombol Mode Demo | Klik tombol Demo | Masuk ke aplikasi dengan sesi demo dan DemoBanner tampil | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-05** | Profil (`/profil`) | Mengubah data profil pengguna | Ubah nama/info kontak lalu simpan | Perubahan tersimpan dan tetap tampil setelah refresh | *(isi setelah uji)* | `[ ]` PASS / FAIL |

### B. Modul Katalog & Manajemen Barang
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-06** | Katalog (`/`) | Mencari dan memfilter barang | Kata kunci, pilih kategori, filter tersedia | Daftar barang tersaring sesuai kriteria | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-07** | Tambah Barang (`/barang-saya/tambah`) | Menambah barang baru dengan foto valid | Nama, kategori, deskripsi, foto JPG/PNG ≤ 2 MB | Barang berhasil disimpan, foto tampil di katalog | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-08** | Validasi Upload Foto | Mengunggah file bukan JPG/PNG atau ukuran > 2 MB | File PDF/TXT atau gambar > 2 MB | Sistem menolak upload dengan pesan validasi yang jelas | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-09** | Ubah & Sembunyikan Barang (`/barang-saya/[id]/ubah`) | Mengedit barang atau menonaktifkan visibilitas | Edit deskripsi / klik toggle sembunyikan | Data berubah; barang tersembunyi tidak tampil di katalog publik | *(isi setelah uji)* | `[ ]` PASS / FAIL |

### C. Modul Pengajuan & Aturan Bisnis (Business Rules)
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-10** | Cek Pemilik (BR-02) | Pemilik mencoba meminjam barang miliknya sendiri | Buka barang milik sendiri → ajukan pinjam | Sistem menolak pengajuan pinjam barang sendiri | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-11** | Validasi Tanggal & Durasi (BR-03, BR-04) | Memilih tanggal kembali ≤ tanggal pinjam atau durasi > 7 hari | Tanggal kembali invalid / rentang > 7 hari | Form/API menolak dengan pesan kesalahan | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-12** | Anti-Bentrok Jadwal (BR-05) | Mengajukan pinjaman pada tanggal yang bertabrakan dengan pinjaman aktif | Tanggal beririsan dengan transaksi `disetujui`/`dipinjam` | Pengajuan ditolak karena jadwal bentrok | *(isi setelah uji)* | `[ ]` PASS / FAIL |

### D. Modul Transaksi, Ulasan & Notifikasi
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-13** | Alur Penuh Transaksi (`/transaksi/[id]`) | Pemilik setujui → serah terima → peminjam tandai kembali → pemilik konfirmasi | Klik tombol aksi berurutan oleh peran terkait | Status berpindah: `diajukan → disetujui → dipinjam → menunggu_konfirmasi → selesai` | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-14** | Tolak / Batal Transaksi | Pemilik menolak saat `diajukan`; peminjam membatalkan saat `diajukan`/`disetujui` | Klik Tolak / Batalkan | Status berubah menjadi `ditolak` / `dibatalkan` dan tidak bisa diubah lagi | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-15** | Ulasan (`/transaksi/[id]/ulasan`) | Memberi ulasan setelah transaksi `selesai` (BR-07) | Rating 1–5 bintang + komentar | Ulasan tersimpan dan muncul di halaman detail barang | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-16** | Notifikasi (`/notifikasi`) | Menerima notifikasi transaksi dan menandai sudah dibaca | Aksi transaksi lalu klik baca / tandai semua dibaca | Notifikasi muncul dan jumlah belum dibaca berkurang menjadi 0 | *(isi setelah uji)* | `[ ]` PASS / FAIL |

### E. Modul Admin
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-17** | Dashboard & Kategori (`/admin-panel`, `/admin-panel/kategori`) | Login sebagai admin, lihat statistik, tambah/ubah/hapus kategori | Akun role `admin`, nama kategori baru | Statistik tampil; kategori berhasil ditambah/diubah/dihapus | *(isi setelah uji)* | `[ ]` PASS / FAIL |
| **BB-18** | Moderasi (`/admin-panel/moderasi`) | Admin menonaktifkan/mengaktifkan akun user atau barang | Klik toggle aktif pada user/barang | Status `is_active` berubah dan langsung berefek pada akses/katalog | *(isi setelah uji)* | `[ ]` PASS / FAIL |

---

## 3. Kesimpulan & Bukti Pengujian

- **Pengujian Otomatis:** 3 pemeriksaan utama (`typecheck`, `test:domain`, `build`) telah **PASS**.
- **Pengujian Black Box (Manual):** Total **18 skenario (`BB-01` s.d. `BB-18`)** siap dieksekusi di aplikasi berjalan.
- **Lampiran Bukti (Opsional tapi Direkomendasikan):** Simpan screenshot hasil uji (terutama alur `BB-06`, `BB-12`, `BB-13`, `BB-15`, `BB-17`) di folder `Sprint-5/screenshots/` untuk dilampirkan pada Laporan Akhir.
