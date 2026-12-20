# LAPORAN AKHIR FINAL PROJECT
## BorrowMate — Aplikasi Web Peminjaman Barang Antar Mahasiswa

**Mata Kuliah:** Rekayasa Perangkat Lunak (RPL)  
**Dosen Pengampu:** Cut Alna Fadillah, S.Kom., M.Sc  
**Kelompok:** RPL-Kelompok-4  
**Repository GitHub:** https://github.com/RPLUNIT042026/RPL-Kelompok-4  
**Tautan Deployment:** [ISI MANUAL: Tautan URL Deployment Vercel]  
**Tautan Figma:** [ISI MANUAL: Tautan Figma Sprint 1]  

### Anggota Kelompok
| No | Nama | NIM | Akun GitHub | Peran Utama |
|---|---|---|---|---|
| 1 | Abdul Wahab | 240504113 | `@Xzen-tech` | Product Owner |
| 2 | Arif Firmansyah | 240504123 | `@kecearif786-lgtm` | Developer, Scrum Master Sprint 1 |
| 3 | Riska Fauziati | 250504114 | `@Riskafzti` | Developer, Scrum Master Sprint 2 |
| 4 | M. Fariel Faisa | 250504121 | `@fariel-hub` | Developer, Scrum Master Sprint 3 |
| 5 | Afdeli Lia Sari Br Sembiring | 250504129 | `@Afdeliliasaribrsembiring` | Developer, Scrum Master Sprint 4 |

---

## BAB 1. INTRODUCTION

### 1.1 Latar Belakang
Di lingkungan kampus, kebutuhan mahasiswa terhadap perlengkapan penunjang perkuliahan dan kegiatan kemahasiswaan bersifat dinamis dan sering kali hanya untuk jangka waktu singkat. Banyak mahasiswa memiliki barang yang jarang digunakan secara terus-menerus—seperti tripod, kalkulator ilmiah, alat praktikum, proyektor mini, buku referensi, hingga perlengkapan kepanitiaan. Di sisi lain, mahasiswa lain sering kali membutuhkan barang tersebut hanya untuk satu sesi praktikum, tugas kelompok, atau acara organisasi, sehingga membeli barang baru terasa kurang efisien secara finansial maupun pemanfaatan ruang.

Selama ini, proses pinjam-meminjam barang antar mahasiswa berlangsung secara informal melalui grup pesan singkat, chat pribadi, atau komunikasi lisan yang hanya mengandalkan ingatan masing-masing pihak. Pola komunikasi yang tersebar ini menyulitkan calon peminjam untuk mengetahui barang apa saja yang tersedia, kondisi terkini barang tersebut, serta jadwal ketersediaannya. Pemilik barang pun kerap kewalahan mencatat siapa yang sedang meminjam barangnya, kapan tanggal pengembalian yang disepakati, dan apakah ada permintaan lain di tanggal yang sama.

Cara informal tersebut menimbulkan berbagai kendala operasional, antara lain jadwal peminjaman yang sering bentrok, status ketersediaan barang yang tidak jelas, barang terlambat atau lupa dikembalikan, serta tidak adanya catatan riwayat dan ulasan yang dapat dipercaya untuk membangun rasa aman antar pihak. Apabila terjadi kesalahpahaman mengenai kondisi barang saat serah-terima atau pengembalian, kedua belah pihak tidak memiliki bukti pencatatan transaksi yang runtut.

Berdasarkan permasalahan tersebut, **BorrowMate** dikembangkan sebagai aplikasi web peminjaman barang antar mahasiswa berbasis kesepakatan yang terstruktur dan transparan. Melalui BorrowMate, seluruh siklus peminjaman dirapikan dalam satu sistem terpadu—mulai dari publikasi barang beserta foto dan kondisi, pengajuan jadwal dengan pengecekan bentrok otomatis di sisi server, persetujuan pemilik, konfirmasi serah-terima dan pengembalian, hingga pencatatan riwayat transaksi, notifikasi, dan ulasan pengguna.

### 1.2 Identifikasi Masalah
1. Belum adanya katalog terpusat bagi mahasiswa untuk melihat barang yang tersedia untuk dipinjam beserta kondisi dan lokasinya.
2. Pengajuan peminjaman melalui chat rentan menyebabkan **bentrok jadwal** ketika dua pihak mengajukan barang pada rentang tanggal yang beririsan.
3. Tidak ada pelacakan status transaksi yang jelas (apakah masih diajukan, disetujui, sedang dipinjam, atau sudah kembali).
4. Tidak ada pencatatan riwayat transaksi dan ulasan sebagai bahan kepercayaan antar mahasiswa.

### 1.3 Tujuan Proyek
1. Membangun platform web peminjaman barang antar mahasiswa yang terstruktur, mudah digunakan, dan responsif.
2. Menyediakan mekanisme validasi jadwal otomatis di sisi server (*server-side atomic conflict check*) untuk mencegah bentrok jadwal peminjaman.
3. Mengelola siklus status transaksi menggunakan *state machine* yang ketat agar setiap perpindahan status tercatat dan sesuai peran aktor.
4. Menyediakan fitur notifikasi, ulasan, serta panel administrasi untuk moderasi akun dan barang.

### 1.4 Ruang Lingkup
Lingkup aplikasi BorrowMate mencakup:
- Registrasi, login (NIM/Email), mode demo, dan pengelolaan profil pengguna.
- Katalog barang lengkap dengan foto, kategori, kondisi, lokasi umum, pencarian kata kunci, dan filter ketersediaan.
- Manajemen barang milik pengguna (tambah, ubah, unggah foto, sembunyikan/tampilkan).
- Pengajuan peminjaman dengan validasi durasi dan pengecekan bentrok jadwal atomik.
- Siklus transaksi lengkap (`Diajukan → Disetujui → Dipinjam → Menunggu Konfirmasi → Selesai`, serta `Ditolak` / `Dibatalkan`).
- Pencatatan riwayat, notifikasi dalam aplikasi, ulasan 1–5 bintang setelah selesai, dan panel admin.
- **Batasan lingkup tugas kuliah:** Peminjaman berbasis kesepakatan antar pengguna, **tanpa fitur pembayaran** dan **tanpa integrasi pengiriman barang**.

---

## BAB 2. REQUIREMENT ANALYSIS

### 2.1 Target Pengguna
| Aktor | Deskripsi | Hak Akses Utama |
|---|---|---|
| **Peminjam** | Mahasiswa yang mencari dan meminjam barang | Mencari/filter barang, mengajukan peminjaman, membatalkan pengajuan, konfirmasi penerimaan & pengembalian, memberi ulasan |
| **Pemilik Barang** | Mahasiswa yang menawarkan barangnya | Mendaftarkan & mengelola barang, menyetujui/menolak permintaan, konfirmasi serah-terima & pengembalian |
| **Admin** | Pengelola sistem | Melihat ringkasan statistik, mengelola kategori (CRUD), memoderasi (mengaktifkan/menonaktifkan) akun dan barang |

*Catatan: Satu akun mahasiswa dapat berperan sebagai Pemilik sekaligus Peminjam bergantung pada relasinya dengan barang dalam suatu transaksi.*

### 2.2 Functional Requirements (Kebutuhan Fungsional)
Prioritas menggunakan skala MoSCoW (**M** = Must, **S** = Should, **C** = Could):

| Kode | Kebutuhan Fungsional | Aktor | Prioritas |
|---|---|---|---|
| FR-01 | Sistem memungkinkan mahasiswa mendaftar dengan NIM, nama, email, dan kata sandi | Semua | M |
| FR-02 | Sistem memungkinkan pengguna login dan logout | Semua | M |
| FR-03 | Sistem memungkinkan pengguna mengubah data profil | Semua | S |
| FR-04 | Sistem menampilkan daftar barang yang tersedia | Peminjam | M |
| FR-05 | Sistem memungkinkan pencarian barang berdasarkan kata kunci | Peminjam | M |
| FR-06 | Sistem memungkinkan penyaringan barang berdasarkan kategori | Peminjam | S |
| FR-07 | Sistem menampilkan detail barang (foto, kondisi, pemilik, ketersediaan) | Peminjam | M |
| FR-08 | Sistem memungkinkan pengajuan peminjaman dengan tanggal pinjam dan kembali | Peminjam | M |
| FR-09 | Sistem memungkinkan pembatalan pengajuan yang belum diproses | Peminjam | S |
| FR-10 | Sistem menampilkan riwayat dan status peminjaman | Peminjam, Pemilik | M |
| FR-11 | Sistem memungkinkan pemilik menambah, mengubah, dan mengelola barang | Pemilik | M |
| FR-12 | Sistem memungkinkan pemilik menyetujui atau menolak permintaan | Pemilik | M |
| FR-13 | Sistem memungkinkan konfirmasi serah terima barang | Pemilik, Peminjam | S |
| FR-14 | Sistem memungkinkan pemilik mengonfirmasi pengembalian barang | Pemilik | M |
| FR-15 | Sistem memungkinkan peminjam memberi ulasan setelah barang dikembalikan | Peminjam | C |
| FR-16 | Sistem memungkinkan admin mengelola akun pengguna | Admin | S |
| FR-17 | Sistem memungkinkan admin memoderasi barang yang tidak layak | Admin | S |

### 2.3 Non-Functional Requirements (Kebutuhan Non-Fungsional)
| Kode | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Keamanan | Kata sandi disimpan dalam bentuk hash (dikelola Supabase Auth) |
| NFR-02 | Keamanan | Hanya pengguna yang login dapat mengajukan peminjaman atau mengelola barang |
| NFR-03 | Kegunaan | Antarmuka mudah dipahami mahasiswa tanpa pelatihan khusus |
| NFR-04 | Kompatibilitas | Dapat diakses melalui peramban modern di desktop dan ponsel (responsif) |
| NFR-05 | Kinerja | Halaman utama dimuat cepat pada koneksi normal |
| NFR-06 | Keandalan | Data peminjaman tersimpan aman di PostgreSQL dan tidak hilang saat gangguan |
| NFR-07 | Integritas | Barang yang sedang dipinjam tidak dapat diajukan pada periode yang bentrok |

### 2.4 Business Rules (Aturan Bisnis)
| Kode | Aturan Bisnis |
|---|---|
| BR-01 | Hanya pengguna terdaftar dengan NIM yang valid yang dapat meminjam atau meminjamkan |
| BR-02 | Pemilik tidak dapat meminjam barangnya sendiri |
| BR-03 | Tanggal kembali harus setelah tanggal pinjam |
| BR-04 | Durasi peminjaman maksimal 7 hari |
| BR-05 | Satu barang hanya dapat dipinjam satu orang pada periode yang sama |
| BR-06 | Pengajuan yang tidak diproses pemilik dalam 2 hari otomatis kedaluwarsa |
| BR-07 | Ulasan hanya dapat diberikan setelah transaksi berstatus `selesai` |

### 2.5 User Stories
| ID | Sebagai | Saya Ingin | Agar | Referensi |
|---|---|---|---|---|
| US-01 | Peminjam | mencari barang berdasarkan kata kunci & kategori | cepat menemukan barang yang dibutuhkan | FR-05, FR-06 |
| US-02 | Peminjam | mengajukan peminjaman pada tanggal tertentu | dapat memakai barang sesuai jadwal kegiatan | FR-08 |
| US-03 | Peminjam | melihat status pengajuan saya | mengetahui apakah sudah disetujui atau ditolak | FR-10 |
| US-04 | Pemilik | mengunggah barang dengan foto dan kondisi | peminjam mengetahui keadaan barang sebenarnya | FR-11 |
| US-05 | Pemilik | menyetujui atau menolak permintaan masuk | dapat mengatur kesiapan barang | FR-12 |
| US-06 | Pemilik | mengonfirmasi barang sudah kembali | riwayat peminjaman tercatat dengan benar | FR-14 |
| US-07 | Admin | menonaktifkan akun atau barang bermasalah | platform tetap aman dan tertib | FR-16, FR-17 |

---

## BAB 3. SYSTEM DESIGN

### 3.1 System Architecture
BorrowMate menggunakan arsitektur web modern berbasis **Next.js 15 App Router** dan **Supabase**:
1. **Presentation & Application Layer (Next.js 15 + React 19 + Tailwind CSS v4):** Menangani Server Components, Client Components interaktif, Middleware proteksi rute (`src/middleware.ts`), serta API Route Handlers (`src/app/api/*`).
2. **Backend-as-a-Service (Supabase):**
   - **Supabase Auth:** Autentikasi berbasis email/NIM dan manajemen sesi SSR (`@supabase/ssr`).
   - **PostgreSQL + RLS + Atomic RPC:** Penyimpanan relasional dengan *Row Level Security* serta *Stored Procedures* (`create_borrow_request`, `apply_transaction_action`, `expire_stale_requests`) menggunakan `SELECT ... FOR UPDATE` untuk menjamin integritas data terhadap *race condition*.
   - **Supabase Storage:** Bucket `item-images` untuk menyimpan foto barang dengan validasi tipe file (*magic bytes*) dan ukuran maksimal 2 MB.

### 3.2 UML Diagrams Summary
Seluruh perancangan UML disusun pada Sprint 2 (tersedia di folder `sprint-2/`):
- **Use Case Diagram (`sprint-2/Use-case.md`):** Memetakan 16 Use Case (`UC-01` s.d. `UC-16`) untuk aktor Peminjam, Pemilik, dan Admin dengan relasi `«include»` (wajib login) dan `«extend»`.

[SISIPKAN GAMBAR/DIAGRAM: Use Case Diagram BorrowMate — ambil dari sprint-2/assets/use-case-diagram.svg atau ekspor PNG]

- **Activity Diagram (`sprint-2/Activity-diagram.md`):** Menggambarkan alur kerja utama mulai dari pendaftaran barang, pengajuan & pengecekan bentrok, persetujuan, serah-terima, hingga pengembalian dan ulasan.

[SISIPKAN GAMBAR/DIAGRAM: Activity Diagram BorrowMate — ekspor dari sprint-2/Activity-diagram.md]

- **Class Diagram (`sprint-2/Class-Diagram.md`):** Memodelkan entitas `Profile`, `Category`, `Item`, `ItemImage`, `Transaction`, `TransactionEvent`, `Review`, dan `Notification` beserta relasinya.

[SISIPKAN GAMBAR/DIAGRAM: Class Diagram BorrowMate — ekspor dari sprint-2/Class-Diagram.md]

- **Sequence Diagram (`sprint-2/Sequence_diagram_sprint2.md`):** Menjelaskan interaksi berurutan antara pengguna, UI, API handler, dan database pada proses pengajuan serta transaksi.

[SISIPKAN GAMBAR/DIAGRAM: Sequence Diagram BorrowMate — ekspor dari sprint-2/Sequence_diagram_sprint2.md]

- **State Machine Transaksi:**

```
[*] -> Diajukan
Diajukan -> Disetujui (Pemilik)
Diajukan -> Ditolak (Pemilik)
Diajukan -> Dibatalkan (Peminjam)
Disetujui -> Dipinjam (Serah Terima)
Disetujui -> Dibatalkan (Peminjam / Pemilik)
Dipinjam -> MenungguKonfirmasi (Peminjam tandai kembali)
MenungguKonfirmasi -> Selesai (Pemilik konfirmasi kembali)
```

### 3.3 Database Design (`supabase/migrations/0001_borrowmate_schema.sql`)
Basis data PostgreSQL terdiri dari **8 tabel utama** dan **5 fungsi/RPC**:
- **Tabel:** `public.profiles`, `public.categories`, `public.items`, `public.item_images`, `public.transactions`, `public.transaction_events`, `public.reviews`, `public.notifications`.
- **Fungsi & RPC:** `set_updated_at()`, `is_admin_user()`, `create_borrow_request(...)`, `apply_transaction_action(...)`, dan `expire_stale_requests(p_days int DEFAULT 2)`.

### 3.4 UI/UX Design
Perancangan antarmuka awal dibuat pada Sprint 1–2 (Figma & mockup di `sprint-2/mockup/`), kemudian disempurnakan pada Sprint 3–4 dengan desain responsif desktop dan mobile menggunakan Tailwind CSS v4, *dark/light theme toggle*, *onboarding guide*, *toast notification*, dan komponen kartu interaktif.

[SISIPKAN GAMBAR/DIAGRAM: Mockup UI/UX & Wireframe BorrowMate — ambil dari sprint-2/mockup/ atau screenshot Figma]

---

## BAB 4. IMPLEMENTATION

### 4.1 Teknologi dan Tools yang Digunakan
| Kategori | Teknologi / Tools |
|---|---|
| **Frontend & Fullstack Framework** | Next.js 15 (`App Router`), React 19, TypeScript 5.7 |
| **Styling & Ikon** | Tailwind CSS v4, `lucide-react` |
| **Database, Auth & Storage** | Supabase (PostgreSQL, Supabase Auth, Supabase Storage, RLS) |
| **Version Control & Kolaborasi** | Git, GitHub (Issues, Projects, Pull Requests) |
| **Deployment Target** | Vercel |

### 4.2 Implementasi Fitur
Aplikasi **BorrowMate** dibangun menggunakan **Next.js 15 (App Router)** dan **Supabase** (`Sprint-4/borrowmate-nextjs/`) dengan cakupan fitur utama:
1. **Autentikasi & Profil (`/masuk`, `/daftar`, `/profil`):** Login NIM/Email, pemeriksaan akun nonaktif (UC-02 3b), serta fitur **Mode Demo** (`/api/auth/demo`) untuk mempermudah pengujian/presentasi.
2. **Katalog & Pengajuan (`/`, `/barang/[id]`, `/barang/[id]/ajukan`):** Pencarian kata kunci, filter kategori & ketersediaan, serta pengajuan pinjaman tervalidasi BR-02, BR-03, BR-04, dan BR-05.
3. **Manajemen Barang (`/barang-saya`, `/barang-saya/tambah`, `/barang-saya/[id]/ubah`):** CRUD barang dan unggah foto JPG/PNG ≤ 2 MB dengan validasi *magic bytes* ke Supabase Storage.
4. **Transaksi, Ulasan & Notifikasi (`/peminjaman`, `/permintaan-masuk`, `/riwayat`, `/transaksi/[id]`, `/transaksi/[id]/ulasan`, `/notifikasi`):** Eksekusi *state machine* atomik, log audit `transaction_events`, ulasan bintang 1–5, dan notifikasi belum dibaca.
5. **Panel Admin (`/admin-panel`, `/admin-panel/kategori`, `/admin-panel/moderasi`):** Statistik transaksi, CRUD kategori, dan moderasi status aktif pengguna maupun barang.
6. **Cron Kedaluwarsa Otomatis (`POST /api/cron/expire-requests`):** Menjalankan `expire_stale_requests(2)` untuk BR-06.

[SISIPKAN GAMBAR/DIAGRAM: Screenshot Aplikasi Hasil Implementasi (Katalog Utama, Detail Transaksi, dan Panel Admin)]

### 4.3 Dokumentasi Aplikasi
Dokumentasi teknis lengkap (struktur folder, API endpoints, cara menjalankan lokal, dan panduan deployment Vercel + Supabase) serta panduan pengguna tersedia pada folder `Sprint-5/`:
- `Sprint-5/Project-Documentation.md`
- `Sprint-5/User-Manual.md`

---

## BAB 5. TESTING & EVALUATION

### 5.1 Testing Strategy
Strategi pengujian BorrowMate menggabungkan dua pendekatan:
1. **Automated Technical Verification:** Memastikan bebas error tipe TypeScript (`tsc --noEmit`), memverifikasi logika aturan domain state machine (`node --test tests/*.test.mjs`), dan memvalidasi kompilasi produksi (`next build`).
2. **Black Box Testing (Equivalence Partitioning, Boundary Value Analysis, Negative Testing, Role-Based Access Testing):** Dilakukan pada 19 Desember 2026 terhadap aplikasi yang berjalan (`next build` → `next start`, PostgreSQL 16 + PostgREST 12.2.3 asli dengan RLS/RPC aktif, serta emulator lokal Auth & Storage) sebanyak **165 skenario** di seluruh peran (Peminjam, Pemilik, Admin).

### 5.2 Hasil Pengujian Otomatis (Sudah Dijalankan)
| Pengujian | Perintah | Hasil | Keterangan |
|---|---|---|---|
| **Type Checking** | `npm run typecheck` | **PASS** (exit 0) | Seluruh kode TypeScript valid tanpa error. |
| **Domain Unit Test** | `npm run test:domain` | **PASS** (2/2) | Lulus pengujian alur lengkap peminjaman dan aturan peran pembatalan/penolakan. |
| **Production Build** | `npm run build` | **PASS** (exit 0) | 26/26 halaman, 18 API route handlers + middleware berhasil dikompilasi. |

### 5.3 Hasil Pengujian Black Box
Pengujian dilakukan pada **19 Desember 2026** dengan total **165 skenario** (`162 PASS / 3 FAIL`, tingkat kelulusan **98.2%**). Rincian lengkap per skenario tersedia pada `Sprint-5/Final-Testing-Report.md`.

**Ringkasan per Modul:**
- **A. Autentikasi, Proteksi Rute & Profil:** 30/30 PASS
- **B. Katalog & Manajemen Barang:** 33/33 PASS
- **C. Pengajuan & Aturan Bisnis (BR-02 s.d. BR-05):** 25/25 PASS
- **D. Transaksi, Ulasan & Notifikasi:** 41/44 PASS (3 FAIL pada `BB-13e2`, `BB-13e3`, `BB-15e`)
- **E. Modul Admin:** 24/24 PASS
- **F. Kedaluwarsa Otomatis (BR-06) & Navigasi:** 9/9 PASS

| ID | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual & Status |
|---|---|---|---|---|
| BB-01 | Register (`/daftar`) | Daftar akun mahasiswa baru, duplikat NIM/email, validasi field & batas password | Akun & profil tersimpan; input invalid/duplikat ditolak (HTTP 400) | **PASS (8/8)** — Registrasi valid HTTP 200; duplikat/invalid ditolak HTTP 400 sesuai pesan. |
| BB-02 | Login (`/masuk`) | Login dengan NIM atau Email (case-insensitive) valid | Sesi aktif terbentuk, masuk beranda `/` | **PASS (3/3)** — Login NIM/email HTTP 200, cookie sesi aktif, `GET /` HTTP 200. |
| BB-03 | Login Negatif & Proteksi | Password salah, akun nonaktif, injeksi, akses tanpa login | Login ditolak (401/403); akses terproteksi dialihkan/ditolak | **PASS (13/13)** — Password salah 401, akun nonaktif 403, API tanpa sesi 401, halaman 307 ke `/masuk`. |
| BB-04 | Mode Demo | Login & keluar menggunakan tombol Mode Demo | Masuk sesi demo (`bm_demo`), keluar menghapus akun demo | **PASS (2/2)** — Banner demo tampil; setelah keluar akun demo terhapus dari DB (`1 → 0`). |
| BB-05 | Profil (`/profil`) | Ubah nama/HP/email, validasi kosong & duplikat email | Perubahan tersimpan permanen; duplikat email ditolak | **PASS (4/4)** — Perubahan tampil setelah refresh; login dengan email baru berhasil (HTTP 200). |
| BB-06 | Katalog (`/`) | Pencarian kata kunci (judul/deskripsi), filter kategori, karakter khusus | Daftar barang sesuai filter; input khusus aman (HTTP 200) | **PASS (7/7)** — Pencarian & filter kategori akurat; tidak ada error 500 pada input khusus. |
| BB-07 | Tambah Barang | Tambah barang + foto JPG/PNG valid, multi-foto, XSS pada judul | Barang & foto tersimpan, URL foto publik 200, teks ter-escape | **PASS (5/5)** — Barang & foto tersimpan di DB/Storage; tag `<script>` ter-escape di HTML. |
| BB-08 | Validasi Upload | Unggah PDF/TXT/GIF, > 2 MB, file palsu (*magic bytes*), field kosong | Ditolak HTTP 400 dengan pesan validasi; batas tepat 2 MB diterima | **PASS (10/10)** — File 2.097.152 B diterima (200); +1 B & *magic bytes* palsu ditolak (400). |
| BB-09 | Ubah & Hapus Barang | Edit detail, toggle sembunyikan, hapus barang, uji akses pihak lain | Pemilik bisa ubah/toggle/hapus; pihak lain ditolak (HTTP 404) | **PASS (11/11)** — Semua mutasi pemilik sukses; akses pengguna lain ditolak 404. |
| BB-10 | Cek Pemilik (BR-02) | Pemilik ajukan pinjam barang sendiri & cek tombol detail barang | Pengajuan ditolak (HTTP 400); tombol Ajukan tidak tampil | **PASS (2/2)** — API menolak HTTP 400; halaman detail menampilkan tombol *Ubah barang ini*. |
| BB-11 | Validasi Tanggal (BR-03/04) | Tanggal kembali ≤ pinjam, masa lalu, > 7 hari, tujuan kosong | Form/API menolak (HTTP 400); durasi 1–7 hari diterima (200) | **PASS (12/12)** — Durasi 1 hari & 7 hari diterima (200); 8 hari & tanggal lampau ditolak (400). |
| BB-12 | Anti-Bentrok (BR-05) | Ajukan beririsan, persis sama, batas hari, dan *race condition* | Ditolak HTTP 409; persetujuan paralel hanya 1 yang berhasil | **PASS (11/11)** — Jadwal bentrok ditolak 409; uji paralel `[200, 400]` dengan 1 disetujui. |
| BB-13 | Alur Penuh Transaksi | Setujui → Serah Terima → Kembali → Konfirmasi + status ketersediaan | Status berpindah hingga `selesai` & label ketersediaan akurat | **PARTIAL (10/12)** — State machine & riwayat PASS; **2 FAIL** (`BB-13e2`, `BB-13e3`, Temuan **F-01**). |
| BB-14 | Tolak / Batal & State Machine | Tolak, batalkan pengajuan, uji lompat status & akses pihak ketiga | Status `ditolak`/`dibatalkan` final; aksi ilegal ditolak (400) | **PASS (14/14)** — Pembatalan membebaskan jadwal; seluruh aksi ilegal/peran ditolak HTTP 400. |
| BB-15 | Ulasan (BR-07) | Beri rating 1–5 bintang setelah `selesai`, validasi rating, cek tampilan | Ulasan tersimpan & tampil di profil/detail barang | **PARTIAL (11/12)** — Simpan & tampil di `/profil` PASS; **1 FAIL** (`BB-15e`, Temuan **F-03**). |
| BB-16 | Notifikasi | Terima notifikasi transaksi, tandai baca satu/semua, isolasi antar user | Notifikasi muncul; badge belum dibaca berkurang menjadi 0 | **PASS (6/6)** — Notifikasi akurat (`10 → 9 → 0`); akses milik pengguna lain ditolak 404. |
| BB-17 | Admin Dashboard & Kategori | Proteksi non-admin, statistik dashboard, CRUD kategori | Non-admin ditolak (403); statistik & CRUD kategori sesuai DB | **PASS (14/14)** — API non-admin 403; kategori terpakai dilindungi (400). |
| BB-18 | Admin Moderasi & Cron/Navigasi | Toggle aktif user/barang, cron `expire-requests` (BR-06), navigasi | Status `is_active` berefek; pengajuan > 2 hari kedaluwarsa | **PASS (19/19)** — Moderasi user/barang (10/10), cron BR-06 (4/4), navigasi & logout (5/5) PASS. |

### 5.4 Bug Fixing
Selama fase Sprint 4 menuju Sprint 5, perbaikan yang dilakukan tercatat pada `Sprint-5/Bug-Fixing-Report.md`:
1. **BUG-01 (Resolved):** Normalisasi nama folder dynamic route dari `%5Bid%5D` menjadi `[id]` agar kompatibel lintas sistem operasi dan deployment.
2. **BUG-02 (Resolved):** Verifikasi *type safety* dan kompilasi komponen UI baru (`Hero3DCanvas`, `OnboardingGuide`, `ThemeToggle`, `Tilt3DCard`, `ToastProvider`) hingga `npm run build` lulus.
3. **BUG-03 (Resolved):** Pencegahan *race condition* bentrok jadwal menggunakan PostgreSQL RPC atomik (`SELECT ... FOR UPDATE`).
4. **BUG-04 (Open — Tooling):** Konfigurasi ESLint non-interaktif untuk `npm run lint` dicatat sebagai tindak lanjut opsional CI/CD.
5. **Temuan Baru Black Box Testing (19 Desember 2026):**
   - **F-01 (Open — Medium):** Status *"Sedang dipinjam"* & filter *"Hanya tersedia"* (`BB-13e2`, `BB-13e3`) tidak akurat bagi pengguna yang tidak terlibat transaksi akibat kebijakan RLS pada tabel `transactions`. Disarankan menghitung `on_loan` via `service_role` atau RPC `SECURITY DEFINER`.
   - **F-02 (Open — Low / Catatan):** Pengalihan non-admin (`/admin-panel*`) dan halaman transaksi orang lain mengirim HTTP 200 (tanpa kebocoran data) karena streaming `loading.tsx`.
   - **F-03 (Open — Low):** Ulasan tampil di `/profil` namun belum ditampilkan di `/barang/[id]` (`BB-15e`); perlu sinkronisasi dokumentasi atau UI.
4. **BUG-04 (Open - Tooling):** Konfigurasi ESLint non-interaktif untuk `npm run lint` dicatat sebagai tindak lanjut opsional CI/CD.

### 5.5 Evaluasi Pengguna
[ISI MANUAL: Ringkasan feedback pengujian manual / demo dengan rekan atau dosen setelah UAT dilakukan]

---

## BAB 6. PROJECT MANAGEMENT

### 6.1 Agile Methodology
Tim menerapkan metodologi **Agile Scrum** dengan siklus sprint bertahap, papan pelacakan tugas (GitHub Issues & Projects), kolaborasi Git berbasis cabang dan Pull Request, serta peran **Scrum Master bergilir** setiap sprint agar seluruh anggota memahami pengelolaan proses Scrum.

### 6.2 Sprint Planning & Sprint Backlog
Setiap sprint diawali dengan **Sprint Planning** untuk memilih item dari **Product Backlog** berdasarkan prioritas Product Owner:
- **Sprint 1 Backlog:** Pembentukan tim, perumusan masalah & ruang lingkup, penyusunan Product Backlog, dan desain awal UI/UX.
- **Sprint 2 Backlog:** Perancangan UML (Use Case, Activity, Class, Sequence Diagram), analisis kebutuhan (FR/NFR/BR), dan mockup antarmuka.
- **Sprint 3 Backlog:** Pengembangan fitur inti aplikasi (autentikasi, manajemen barang, katalog, pencarian/filter, dan pengecekan bentrok jadwal).
- **Sprint 4 Backlog:** Integrasi penuh Next.js 15 + Supabase (Auth, Storage, RLS, RPC atomik), transaksi *state machine*, ulasan, notifikasi, dan panel admin.
- **Sprint 5 Backlog:** Pengujian akhir (unit test & Black Box Testing), perbaikan bug, persiapan deployment Vercel, penyusunan User Manual, dokumentasi teknis, dan Laporan Akhir.

### 6.3 Pembagian Tugas & Peran
- **Product Owner:** Abdul Wahab (mengelola Product Backlog, prioritas fitur, dan penerimaan hasil sprint).
- **Scrum Master Bergilir:** Sprint 1 (Arif Firmansyah), Sprint 2 (Riska Fauziati), Sprint 3 (M. Fariel Faisa), Sprint 4 (Afdeli Lia Sari Br Sembiring).
- **Developer:** Seluruh anggota selain Product Owner berperan aktif sebagai Developer sesuai modul masing-masing.

### 6.4 Progres Setiap Sprint (Sprint 1 – Sprint 5)
| Sprint | Fokus Utama | Deliverables yang Dihasilkan |
|---|---|---|
| **Sprint 1 (September)** | Project Initiation & UX Design | Profil Kelompok, Profil Project, Project Charter, Product Backlog, Pembagian Peran |
| **Sprint 2 (Oktober)** | System Design & Requirement | Analisis Kebutuhan (FR/NFR/BR/US), Use Case, Activity, Class, Sequence, Deployment Diagram, Mockup UI |
| **Sprint 3 (November)** | Feature Development & Refinement | Implementasi fitur inti aplikasi (autentikasi, CRUD barang, katalog, pencarian & filter, pengajuan & cek bentrok jadwal) |
| **Sprint 4 (Nov–Des)** | Development, Integration & Stabilization | Integrasi penuh Next.js 15 + Supabase (`Sprint-4/borrowmate-nextjs/`), RLS & RPC atomik, Storage foto, ulasan, notifikasi, panel admin |
| **Sprint 5 (Desember)** | Final Testing & Deployment Prep | Verifikasi build & unit test, `Final-Testing-Report.md` (Black Box), `Bug-Fixing-Report.md`, `User-Manual.md`, `Project-Documentation.md`, Deployment Vercel, Laporan Akhir |

---

## BAB 7. CONCLUSION

### 7.1 Kesimpulan
Proyek **BorrowMate** berhasil dirancang dan dibangun untuk menjawab permasalahan peminjaman barang antar mahasiswa. Dengan arsitektur **Next.js 15** dan **Supabase**, sistem mampu mengelola katalog barang, mencegah bentrok jadwal secara atomik di database, mengawal alur transaksi melalui *state machine*, serta menyediakan fitur ulasan, notifikasi, dan moderasi admin.

### 7.2 Keterbatasan Sistem
1. Aplikasi membatasi ruang lingkup pada peminjaman berbasis kesepakatan tanpa pembayaran maupun integrasi kurir pengiriman.
2. Mekanisme pengingat atau kedaluwarsa otomatis (`expire-requests`) bergantung pada pemicu cron eksternal.
3. Konfigurasi ESLint non-interaktif belum diinisialisasi di proyek untuk otomasi CI lint.

### 7.3 Future Development
1. Menambahkan notifikasi real-time melalui email atau WhatsApp/push notification.
2. Menambahkan fitur kalender ketersediaan visual pada halaman detail barang.
3. Mengintegrasikan verifikasi akun kampus (SSO / email domain kampus) serta analitik peminjaman yang lebih mendalam di panel admin.

---

## LAMPIRAN LAPORAN

1. **Tautan GitHub Repository:** https://github.com/RPLUNIT042026/RPL-Kelompok-4
2. **Tautan Figma:** [ISI MANUAL: Tautan Figma Sprint 1]
3. **Tautan Aplikasi yang Sudah Di-deploy (Vercel):** [ISI MANUAL: Tautan URL Deployment Vercel]
4. **Screenshot Aplikasi:**

[SISIPKAN GAMBAR/DIAGRAM: Kumpulan Screenshot Aplikasi Hasil Uji Manual dari Sprint-5/screenshots/]

5. **Dokumentasi Testing:** Lihat `Sprint-5/Final-Testing-Report.md` & `Sprint-5/Bug-Fixing-Report.md`
6. **Dokumentasi Pengguna & Teknis:** Lihat `Sprint-5/User-Manual.md` & `Sprint-5/Project-Documentation.md`
7. **Sprint Review & Progress Setiap Sprint:** Ringkasan progres tercatat pada **BAB 6.4** serta folder `Sprint-1/`, `sprint-2/`, `Sprint-3/`, `Sprint-4/`, dan `Sprint-5/` di repository GitHub.
