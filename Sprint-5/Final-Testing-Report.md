# Final Testing Report — BorrowMate (Sprint 5)

**Tanggal Pengujian:** 19 Desember 2026  
**Target Aplikasi:** `Sprint-4/borrowmate-nextjs` (Next.js 15.5.29 + TypeScript + Supabase)  
**Metode Pengujian:** Automated Technical Verification + Black Box Testing (Equivalence Partitioning, Boundary Value Analysis, Negative Testing, Role-Based Access Testing)  
**Penguji:** Claude (eksekusi otomatis terhadap aplikasi yang berjalan)

---

## 1. Lingkungan & Cara Pengujian

Pengujian dilakukan **terhadap aplikasi Next.js yang benar-benar dijalankan** (`next build` → `next start`, port 3100). Penguji hanya memberi input dan mengamati output (respons HTTP, pesan, isi halaman, serta efek yang terlihat di database), **tanpa mengubah kode aplikasi**.

| Komponen | Yang Dipakai Saat Pengujian | Keterangan |
|---|---|---|
| Aplikasi | Next.js 15.5.29 production build, Node.js 22 | Kode persis dari `Sprint-4/borrowmate-nextjs` |
| Database | **PostgreSQL 16 asli** | Skema, RLS policy, trigger, dan RPC (`create_borrow_request`, `apply_transaction_action`, `expire_stale_requests`) dijalankan langsung dari `supabase/migrations/0001_borrowmate_schema.sql` + `seed.sql` |
| REST API Supabase | **PostgREST 12.2.3 asli** | Memakai JWT dengan peran `anon` / `authenticated` / `service_role`, sehingga RLS benar-benar berlaku |
| Auth & Storage Supabase | **Emulator lokal yang kompatibel** (bukan layanan Supabase cloud) | Meniru endpoint `/auth/v1/*` (daftar, login password, sesi JWT, hapus pengguna) dan `/storage/v1/*` (unggah, hapus, URL publik) |
| Klien pengujian | Skrip Python (`requests`) dengan cookie sesi sungguhan | Memanggil endpoint yang sama dengan yang dipanggil form/tombol UI, serta memeriksa HTML hasil render server |

> **Batasan yang perlu diketahui:**  
> 1. Pengujian dilakukan di level HTTP/API dan HTML hasil render server, **bukan di browser sungguhan**. Aspek tampilan visual, animasi, responsivitas layar, dan validasi sisi-klien (mis. atribut `required` pada input) **belum tercakup**.  
> 2. Auth & Storage memakai emulator, bukan project Supabase produksi. Perilaku bisnis, validasi, RLS, dan RPC database adalah yang asli; namun hal yang spesifik layanan Supabase cloud (mis. konfirmasi email, batas rate-limit, kebijakan bucket di dashboard) **belum diuji**.  
> 3. URL Vercel pada `Sprint-5/README.md` tidak diuji; disarankan menjalankan ulang skenario kunci di sana.

---

## 2. Pengujian Teknis Otomatis (Dijalankan Ulang)

| No | Jenis Pengujian | Perintah | Hasil | Keterangan |
|---|---|---|---|---|
| 1 | **Type Checking** | `npx tsc --noEmit` | **PASS** (exit 0) | Tidak ada error tipe. |
| 2 | **Domain Unit Test** | `npm run test:domain` | **PASS** (2/2) | State machine peminjaman & aturan peran. |
| 3 | **Production Build** | `npx next build` | **PASS** | Kompilasi sukses, 26/26 halaman, 18 route handler API + middleware. |

---

## 3. Ringkasan Hasil Black Box

| Modul | Jumlah Uji | PASS | FAIL |
|---|---|---|---|
| A. Modul Autentikasi, Proteksi Rute & Profil | 30 | 30 | 0 |
| B. Modul Katalog & Manajemen Barang | 33 | 33 | 0 |
| C. Modul Pengajuan & Aturan Bisnis (Business Rules) | 25 | 25 | 0 |
| D. Modul Transaksi, Ulasan & Notifikasi | 44 | 41 | 3 |
| E. Modul Admin | 24 | 24 | 0 |
| F. Pengujian Tambahan (Kedaluwarsa Otomatis & Navigasi) | 9 | 9 | 0 |
| **Total** | **165** | **162** | **3** |

Hasil: **162 dari 165 pengujian lulus (98.2%)**. **3 pengujian gagal**, berasal dari **2 temuan** (F-01 dan F-03, lihat Bagian 5). Satu catatan teknis tambahan (F-02) tidak menggagalkan pengujian karena tidak ada kebocoran data.

---

## 4. Detail Pengujian Black Box

> Kolom **Hasil Aktual** diisi dari hasil eksekusi nyata. Status ✅ = sesuai harapan, ❌ = tidak sesuai harapan. Kolom Hasil Aktual dipersingkat; `err:` berarti isi `errors` pada respons JSON.

### A. Modul Autentikasi, Proteksi Rute & Profil
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-01a** | Register (/daftar) | Mendaftar akun mahasiswa baru (data valid) | Nama 'Budi Pemilik', NIM 2201001, email pemilik@kampus.ac.id, password 11 karakter | HTTP 200, akun & profil tersimpan (role mahasiswa, aktif) | HTTP 200; "message": "Registrasi berhasil. Silakan masuk dengan akun Anda."}; DB profil: mahasiswa\|true\|2201001 | ✅ PASS |
| **BB-01b** | Register | NIM sudah terdaftar | NIM 2201001 (duplikat) | HTTP 400, pesan 'NIM ini sudah terdaftar.' | HTTP 400; {err: {"nim": "NIM ini sudah terdaftar."}} | ✅ PASS |
| **BB-01c** | Register | Email sudah terdaftar (huruf besar/kecil berbeda) | Email PEMILIK@Kampus.ac.id (duplikat) | HTTP 400, pesan 'Email ini sudah terdaftar.' | HTTP 400; {err: {"email": "Email ini sudah terdaftar."}} | ✅ PASS |
| **BB-01d** | Register | NIM bukan angka | NIM 'ABC123' | HTTP 400, pesan NIM wajib angka | HTTP 400; {err: {"nim": "NIM wajib diisi dengan angka."}} | ✅ PASS |
| **BB-01e** | Register | Password kurang dari 8 karakter (batas bawah 7) | Password '1234567' | HTTP 400, pesan minimal 8 karakter | HTTP 400; {err: {"password": "Kata sandi minimal 8 karakter."}} | ✅ PASS |
| **BB-01f** | Register | Password tepat 8 karakter (batas) | Password '12345678' | HTTP 200, akun dibuat | HTTP 200; "message": "Registrasi berhasil. Silakan masuk dengan akun Anda."} | ✅ PASS |
| **BB-01g** | Register | Format email tidak valid | Email 'bukan-email' | HTTP 400, pesan email tidak valid | HTTP 400; {err: {"email": "Masukkan alamat email yang valid."}} | ✅ PASS |
| **BB-01h** | Register | Seluruh kolom kosong | Semua field kosong/spasi | HTTP 400, error pada keempat field | HTTP 400; {err: {"full_name": "Nama lengkap wajib diisi.", "nim": "NIM wajib diisi dengan angka.", "email": "Masukkan alamat email yang valid.", "password": "Kata sandi minimal 8 karakter."}} | ✅ PASS |
| **BB-02a** | Login (/masuk) | Masuk memakai NIM | 2201001 + password benar | HTTP 200, cookie sesi dibuat, GET / menampilkan katalog (200) | HTTP 200; "message": "Selamat datang kembali di BorrowMate."}; cookie=['sb-127-auth-token']; GET / -> 200 | ✅ PASS |
| **BB-02b** | Login (/masuk) | Masuk memakai email | pemilik@kampus.ac.id + password benar | HTTP 200, cookie sesi dibuat, GET / menampilkan katalog (200) | HTTP 200; "message": "Selamat datang kembali di BorrowMate."}; cookie=['sb-127-auth-token']; GET / -> 200 | ✅ PASS |
| **BB-02c** | Login (/masuk) | Masuk memakai email huruf besar | PEMILIK@KAMPUS.AC.ID + password benar | HTTP 200, cookie sesi dibuat, GET / menampilkan katalog (200) | HTTP 200; "message": "Selamat datang kembali di BorrowMate."}; cookie=['sb-127-auth-token']; GET / -> 200 | ✅ PASS |
| **BB-03a** | Login negatif | Password salah | NIM 2201001 + password salah | HTTP 401, pesan 'NIM/email atau kata sandi tidak sesuai.' | HTTP 401; {err: {"form": "NIM/email atau kata sandi tidak sesuai."}}; cookie=0 | ✅ PASS |
| **BB-03b** | Login negatif | Identitas tidak terdaftar | NIM 9999999 | HTTP 401, pesan generik (tidak membocorkan keberadaan akun) | HTTP 401; {err: {"form": "NIM/email atau kata sandi tidak sesuai."}} | ✅ PASS |
| **BB-03c** | Login negatif | Kolom kosong | identifier & password kosong | HTTP 400, pesan wajib diisi | HTTP 400; {err: {"identifier": "NIM atau email wajib diisi.", "password": "Kata sandi wajib diisi."}} | ✅ PASS |
| **BB-03d** | Login negatif | Akun dinonaktifkan admin | NIM 2201002 (is_active=false) + password benar | HTTP 403, pesan 'Akun Anda dinonaktifkan admin...', tidak ada sesi aktif (GET / dialihkan ke /masuk) | HTTP 403; {err: {"form": "Akun Anda dinonaktifkan admin. Hubungi admin untuk mengaktifkannya."}}; GET / -> 307 /masuk | ✅ PASS |
| **BB-03e** | Login negatif | Input berisi karakter injeksi | identifier "x' or '1'='1" | Ditolak (401/400), tidak ada error 500 | HTTP 401; {err: {"form": "NIM/email atau kata sandi tidak sesuai."}} | ✅ PASS |
| **BB-03f** | Login negatif | Identifier berisi sintaks filter PostgREST (koma/titik) | identifier 'a,id.neq.0' | Ditolak (401), tidak mencocokkan akun lain | HTTP 401; {err: {"form": "NIM/email atau kata sandi tidak sesuai."}} | ✅ PASS |
| **BB-03g** | Proteksi rute | Akses halaman terproteksi tanpa login | GET /riwayat tanpa sesi | Dialihkan ke /masuk?next=/riwayat | HTTP 307; Location=/masuk?next=%2Friwayat | ✅ PASS |
| **BB-03h** | Proteksi rute | Pengguna login membuka /masuk | GET /masuk dengan sesi aktif | Dialihkan ke / | HTTP 307; Location=/ | ✅ PASS |
| **BB-03i-1** | Proteksi API | POST /api/items tanpa login | Tanpa cookie sesi | HTTP 401 | HTTP 401; {"error": "Silakan masuk terlebih dahulu."} | ✅ PASS |
| **BB-03i-2** | Proteksi API | POST /api/transactions tanpa login | Tanpa cookie sesi | HTTP 401 | HTTP 401; {"error": "Silakan masuk terlebih dahulu."} | ✅ PASS |
| **BB-03i-3** | Proteksi API | PATCH /api/profile tanpa login | Tanpa cookie sesi | HTTP 401 | HTTP 401; {"error": "Silakan masuk terlebih dahulu."} | ✅ PASS |
| **BB-03i-4** | Proteksi API | POST /api/notifications/read-all tanpa login | Tanpa cookie sesi | HTTP 401 | HTTP 401; {"error": "Silakan masuk terlebih dahulu."} | ✅ PASS |
| **BB-03i-5** | Proteksi API | POST /api/admin/categories tanpa login | Tanpa cookie sesi | HTTP 401 | HTTP 401; {"error": "Silakan masuk terlebih dahulu."} | ✅ PASS |
| **BB-04a** | Mode Demo | Masuk dengan tombol Mode Demo | POST /api/auth/demo | HTTP 200, cookie bm_demo, banner 'Akun Demo' tampil di beranda | HTTP 200; "message": "Masuk sebagai Akun Demo."}; cookie=['sb-127-auth-token', 'bm_demo']; banner tampil=True | ✅ PASS |
| **BB-04b** | Mode Demo | Keluar dari akun demo menghapus data demo | Klik 'Keluar & Hapus Demo' | Sesi berakhir, akun demo terhapus dari database | HTTP 200; akun demo sebelum=1, sesudah=0 | ✅ PASS |
| **BB-05a** | Profil (/profil) | Ubah nama & nomor HP lalu muat ulang halaman | Nama 'Budi Pemilik Baru', HP 081234567890 | HTTP 200; data tampil di /profil setelah refresh | HTTP 200; "message": "Profil berhasil diperbarui."}; tampil di halaman: nama=True, hp=True | ✅ PASS |
| **BB-05b** | Profil | Nama kosong & email tidak valid | full_name '', email 'bukan-email' | HTTP 400 dengan error per-field | HTTP 400; {err: {"full_name": "Nama lengkap wajib diisi.", "email": "Masukkan alamat email yang valid."}} | ✅ PASS |
| **BB-05c** | Profil | Mengganti email ke email milik akun lain | email x3@kampus.ac.id (sudah dipakai) | HTTP 400, 'Email ini sudah dipakai akun lain.' | HTTP 400; {err: {"email": "Email ini sudah dipakai akun lain."}} | ✅ PASS |
| **BB-05d** | Profil | Mengganti email lalu login dengan email baru | email -> pemilik.baru@kampus.ac.id | HTTP 200; login dengan email baru berhasil | PATCH HTTP 200; login email baru HTTP 200 | ✅ PASS |

### B. Modul Katalog & Manajemen Barang
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-06a** | Katalog (/) | Cari berdasarkan kata kunci pada judul | q=kalkulus | Hanya 'Buku Kalkulus Purcell' tampil | Kalkulus=True, Kamera=False, Raket=False | ✅ PASS |
| **BB-06b** | Katalog | Cari berdasarkan kata pada deskripsi (huruf kecil) | q=badminton (ada di deskripsi Raket) | Raket tampil | Raket tampil=True | ✅ PASS |
| **BB-06c** | Katalog | Pencarian tidak peka huruf besar/kecil | q=KAMERA | Kamera tampil | Kamera tampil=True | ✅ PASS |
| **BB-06d** | Katalog | Filter berdasarkan kategori | kategori=Olahraga | Hanya barang Olahraga (Raket) | Raket=True; Kamera=False; Buku=False | ✅ PASS |
| **BB-06e** | Katalog | Kata kunci tanpa hasil | q=zzzxxyy | Pesan 'Tidak ada barang yang cocok' | pesan kosong tampil=True | ✅ PASS |
| **BB-06f** | Katalog | Kata kunci berisi karakter khusus (%, kutip, kurung) | q=%'"),(\ | Tidak error (HTTP 200) | HTTP 200 | ✅ PASS |
| **BB-06g** | Katalog | Parameter kategori tidak valid | kategori=abc | Diabaikan, HTTP 200 | HTTP 200 | ✅ PASS |
| **BB-07a** | Tambah Barang (/barang-saya/tambah) | Menambah barang baru dengan foto PNG valid | Nama 'Kamera Canon EOS', kategori Elektronik, kondisi Baik, foto PNG kecil | HTTP 200, barang & foto tersimpan, foto dapat diakses publik | HTTP 200; "id": 1, "message": "Barang berhasil ditambahkan."} | ✅ PASS |
| **BB-07b** | Tambah Barang | Foto yang diunggah dapat dimuat dari URL publik & tampil di katalog | Buka public_url foto; buka katalog | URL foto HTTP 200 bertipe image/png; judul tampil di katalog | URL=http://127.0.0.1:54321/storage/v1/object/public/item-images/items/1/1797667932049-0.png; HTTP 200; Content-Type=image/png; judul di katalog=True | ✅ PASS |
| **BB-07c** | Tambah Barang | Menambah barang dengan foto JPG valid (kategori lain) | Foto JPEG, kategori 'Buku & Catatan' | HTTP 200 | HTTP 200; "id": 2, "message": "Barang berhasil ditambahkan."} | ✅ PASS |
| **BB-07d** | Tambah Barang | Unggah 2 foto sekaligus | 1 PNG + 1 JPG | Kedua foto tersimpan, tepat satu menjadi foto utama | HTTP 200; jumlah/primary = 2/1 | ✅ PASS |
| **BB-07e** | Tambah Barang | Judul berisi tag HTML/skrip (XSS) | Judul '<script>alert(1)</script>Tas' | Disimpan sebagai teks, tampil ter-escape di katalog (skrip tidak dieksekusi) | HTTP 200; mentah di HTML=False; ter-escape=True | ✅ PASS |
| **BB-08a** | Validasi Upload Foto | Unggah file PDF | a.pdf (application/pdf) | HTTP 400, error photos | HTTP 400; {err: {"photos": "Format atau ukuran foto tidak sesuai. Gunakan JPG atau PNG, maksimal 2 MB per foto."}} | ✅ PASS |
| **BB-08b** | Validasi Upload Foto | Unggah file TXT | a.txt (text/plain) | HTTP 400, error photos | HTTP 400; {err: {"photos": "Format atau ukuran foto tidak sesuai. Gunakan JPG atau PNG, maksimal 2 MB per foto."}} | ✅ PASS |
| **BB-08c** | Validasi Upload Foto | Foto 2 MB + 1 byte (melebihi batas) | PNG berukuran 2.097.153 byte | HTTP 400, error photos | HTTP 400; {err: {"photos": "Format atau ukuran foto tidak sesuai. Gunakan JPG atau PNG, maksimal 2 MB per foto."}} | ✅ PASS |
| **BB-08d** | Validasi Upload Foto | Foto tepat 2 MB (batas atas) | PNG berukuran tepat 2.097.152 byte | HTTP 200 (diterima) | HTTP 200; "id": 6, "message": "Barang berhasil ditambahkan."} | ✅ PASS |
| **BB-08e** | Validasi Upload Foto | File teks yang menyamar sebagai PNG (Content-Type palsu) | Isi teks, nama fake.png, Content-Type image/png | HTTP 400 (magic bytes diperiksa) | HTTP 400; {err: {"photos": "Format atau ukuran foto tidak sesuai. Gunakan JPG atau PNG, maksimal 2 MB per foto."}} | ✅ PASS |
| **BB-08f** | Validasi Upload Foto | Unggah GIF | a.gif (image/gif) | HTTP 400 (hanya JPG/PNG) | HTTP 400; {err: {"photos": "Format atau ukuran foto tidak sesuai. Gunakan JPG atau PNG, maksimal 2 MB per foto."}} | ✅ PASS |
| **BB-08g** | Validasi Upload Foto | Tanpa foto sama sekali | Tidak ada file photos | HTTP 400, 'Unggah minimal 1 foto barang.' | HTTP 400; {err: {"photos": "Unggah minimal 1 foto barang."}} | ✅ PASS |
| **BB-08h** | Validasi Upload Foto | Semua kolom teks kosong | Semua field kosong, foto valid | HTTP 400, error tiap field wajib | HTTP 400; {err: {"title": "Nama barang wajib diisi.", "description": "Deskripsi wajib diisi.", "category": "Pilih kategori.", "condition": "Pilih kondisi barang.", "pickup_location": "Lokasi pengambilan wajib diisi."}} | ✅ PASS |
| **BB-08i** | Validasi Upload Foto | Kondisi di luar pilihan | condition='Rusak Berat' | HTTP 400, error condition | HTTP 400; {err: {"condition": "Pilih kondisi yang tersedia."}} | ✅ PASS |
| **BB-08j** | Validasi Upload Foto | Kategori tidak ada | category='Kategori Siluman' | HTTP 400, 'Kategori tidak ditemukan.' | HTTP 400; {err: {"category": "Kategori tidak ditemukan."}} | ✅ PASS |
| **BB-09a** | Ubah Barang (/barang-saya/[id]/ubah) | Mengubah deskripsi, kondisi, lokasi | description/condition/pickup_location baru | HTTP 200, data berubah | HTTP 200; DB=Deskripsi baru diubah\|Sangat baik\|Gedung A | ✅ PASS |
| **BB-09b** | Ubah Barang | Pengguna lain mengubah barang milik orang lain | PATCH /api/items/{id} oleh Sari | HTTP 404, data tidak berubah | HTTP 404; {"error": "Barang tidak ditemukan."} | ✅ PASS |
| **BB-09c** | Ubah Barang | Mengosongkan judul | title='' | HTTP 400 error title | HTTP 400; {err: {"title": "Nama barang wajib diisi."}} | ✅ PASS |
| **BB-09d** | Ubah Barang | Menghapus satu-satunya foto tanpa menambah foto baru | delete_photo=<id foto tunggal> | HTTP 400, 'Unggah minimal 1 foto barang.' | HTTP 400; {err: {"photos": "Unggah minimal 1 foto barang."}} | ✅ PASS |
| **BB-09e** | Ubah Barang | Menambah foto baru pada barang yang sudah punya foto | 1 PNG tambahan | HTTP 200; foto jadi 2, tetap 1 foto utama | HTTP 200; jumlah/primary=2/1 | ✅ PASS |
| **BB-09f** | Sembunyikan Barang | Pemilik menyembunyikan barang (toggle) | POST /api/items/{id}/toggle | is_available=false; hilang dari katalog publik; tombol ajukan nonaktif di detail | HTTP 200; "is_available": false, "message": "Barang disembunyikan dari katalog."}; DB is_available=f; di katalog=False; detail 'Tidak dapat diajukan'=True | ✅ PASS |
| **BB-09g** | Sembunyikan Barang | Mengajukan pinjaman pada barang yang disembunyikan | POST /api/transactions item tersembunyi | HTTP 400 'Barang ini sedang tidak tersedia.' | HTTP 400; {"error": "Barang ini sedang tidak tersedia."} | ✅ PASS |
| **BB-09h** | Sembunyikan Barang | Pengguna lain mencoba toggle barang orang lain | POST toggle oleh Sari | HTTP 404, status tidak berubah | HTTP 404; {"error": "Barang tidak ditemukan."}; is_available=f | ✅ PASS |
| **BB-09i** | Sembunyikan Barang | Menampilkan kembali barang | toggle kedua | Barang tampil lagi di katalog | di katalog=True | ✅ PASS |
| **BB-09j** | Hapus Barang | Menghapus barang tanpa transaksi | DELETE /api/items/{id} | HTTP 200; barang & foto terhapus | HTTP 200; "message": "Barang dihapus."}; sisa di DB=0 | ✅ PASS |
| **BB-09k** | Hapus Barang | Pengguna lain menghapus barang milik orang lain | DELETE oleh Sari | HTTP 404; barang tetap ada | HTTP 404; {"error": "Barang tidak ditemukan."} | ✅ PASS |

### C. Modul Pengajuan & Aturan Bisnis (Business Rules)
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-10** | Cek Pemilik (BR-02) | Pemilik mengajukan pinjam barang miliknya sendiri | Login sebagai pemilik, item milik sendiri, tanggal valid | HTTP 400 'Anda tidak dapat meminjam barang milik sendiri.' | HTTP 400; {"error": "Anda tidak dapat meminjam barang milik sendiri."} | ✅ PASS |
| **BB-10b** | Cek Pemilik (BR-02) | Tampilan detail barang milik sendiri | Buka /barang/{id} sebagai pemilik | Tombol 'Ubah barang ini' tampil, 'Ajukan peminjaman' tidak tampil | Ubah=True; Ajukan=False | ✅ PASS |
| **BB-11a** | Validasi Tanggal & Durasi (BR-03, BR-04) | Tanggal kembali sama dengan tanggal pinjam | 2026-12-22 → 2026-12-22 | HTTP 400 'Tanggal kembali harus setelah tanggal pinjam.' | HTTP 400; {err: {"end_date": "Tanggal kembali harus setelah tanggal pinjam."}} | ✅ PASS |
| **BB-11b** | Validasi Tanggal & Durasi (BR-03, BR-04) | Tanggal kembali sebelum tanggal pinjam | 2026-12-24 → 2026-12-22 | HTTP 400 | HTTP 400; {err: {"end_date": "Tanggal kembali harus setelah tanggal pinjam."}} | ✅ PASS |
| **BB-11c** | Validasi Tanggal & Durasi (BR-03, BR-04) | Durasi 8 hari (melebihi batas) | 2026-12-22 → 2026-12-30 | HTTP 400 'Durasi peminjaman maksimal 7 hari.' | HTTP 400; {err: {"end_date": "Durasi peminjaman maksimal 7 hari."}} | ✅ PASS |
| **BB-11d** | Validasi Tanggal & Durasi (BR-03, BR-04) | Durasi tepat 7 hari (batas atas) | 2026-12-22 → 2026-12-29 | HTTP 200, pengajuan diterima | HTTP 200; "transaction_id": 1, "message": "Pengajuan terkirim. Pemilik akan menanggapi dalam 2 hari."} | ✅ PASS |
| **BB-11e** | Validasi Tanggal & Durasi (BR-03, BR-04) | Durasi 1 hari (batas bawah) | 2027-01-08 → 2027-01-09 | HTTP 200, pengajuan diterima | HTTP 200; "transaction_id": 2, "message": "Pengajuan terkirim. Pemilik akan menanggapi dalam 2 hari."} | ✅ PASS |
| **BB-11f** | Validasi Tanggal & Durasi (BR-03, BR-04) | Tanggal mulai di masa lalu | 2026-12-18 → 2026-12-21 | HTTP 400 'Tanggal mulai tidak boleh sebelum hari ini.' | HTTP 400; {err: {"start_date": "Tanggal mulai tidak boleh sebelum hari ini."}} | ✅ PASS |
| **BB-11g** | Validasi Tanggal & Durasi (BR-03, BR-04) | Tanggal mulai hari ini (batas) | 2026-12-19 → 2026-12-20 | HTTP 200 | HTTP 200; "transaction_id": 3, "message": "Pengajuan terkirim. Pemilik akan menanggapi dalam 2 hari."} | ✅ PASS |
| **BB-11h** | Validasi Tanggal & Durasi (BR-03, BR-04) | Tanggal tidak valid (30 Februari) | 2027-02-30 → 2027-03-02 | HTTP 400 error tanggal | HTTP 400; {err: {"start_date": "Tanggal mulai wajib diisi."}} | ✅ PASS |
| **BB-11i** | Validasi Tanggal & Durasi (BR-03, BR-04) | Tanggal kosong | start/end kosong | HTTP 400 error tanggal wajib diisi | HTTP 400; {err: {"start_date": "Tanggal mulai wajib diisi.", "end_date": "Tanggal kembali wajib diisi."}} | ✅ PASS |
| **BB-11j** | Validasi Tanggal & Durasi (BR-03, BR-04) | Tujuan penggunaan kosong/spasi | purpose='   ' | HTTP 400 'Tujuan penggunaan wajib diisi.' | HTTP 400; {err: {"purpose": "Tujuan penggunaan wajib diisi."}} | ✅ PASS |
| **BB-11k** | Validasi Tanggal & Durasi (BR-03, BR-04) | ID barang tidak valid | item_id='abc' | HTTP 400 'Barang tidak valid.' | HTTP 400; {"error": "Barang tidak valid."} | ✅ PASS |
| **BB-11l** | Validasi Tanggal & Durasi (BR-03, BR-04) | ID barang tidak ada di database | item_id=999999 | HTTP 400/404 'Barang tidak ditemukan.' (bukan 500) | HTTP 400; {"error": "Barang tidak ditemukan."} | ✅ PASS |
| **BB-12a** | Anti-Bentrok Jadwal (BR-05) | Menyiapkan pinjaman yang sudah disetujui | Raket 2027-01-28→2027-01-30 disetujui | Status 'disetujui' | ajukan HTTP 200; setujui HTTP 200; status=disetujui | ✅ PASS |
| **BB-12b** | Anti-Bentrok Jadwal (BR-05) | Jadwal beririsan di tengah | Raket 2027-01-29→2027-01-31 (jadwal disetujui: 2027-01-28→2027-01-30) | HTTP 409 (bentrok) | HTTP 409; {err: {"conflict": "Raket Yonex Arcsaber sudah dipinjam pada 2027-01-28 s.d. 2027-01-30. Pilih tanggal lain.", "start_date": "Jadwal bentrok dengan peminjaman lain."}} | ✅ PASS |
| **BB-12c** | Anti-Bentrok Jadwal (BR-05) | Jadwal persis sama | Raket 2027-01-28→2027-01-30 (jadwal disetujui: 2027-01-28→2027-01-30) | HTTP 409 (bentrok) | HTTP 409; {err: {"conflict": "Raket Yonex Arcsaber sudah dipinjam pada 2027-01-28 s.d. 2027-01-30. Pilih tanggal lain.", "start_date": "Jadwal bentrok dengan peminjaman lain."}} | ✅ PASS |
| **BB-12d** | Anti-Bentrok Jadwal (BR-05) | Jadwal membungkus jadwal lain | Raket 2027-01-27→2027-02-01 (jadwal disetujui: 2027-01-28→2027-01-30) | HTTP 409 (bentrok) | HTTP 409; {err: {"conflict": "Raket Yonex Arcsaber sudah dipinjam pada 2027-01-28 s.d. 2027-01-30. Pilih tanggal lain.", "start_date": "Jadwal bentrok dengan peminjaman lain."}} | ✅ PASS |
| **BB-12e** | Anti-Bentrok Jadwal (BR-05) | Mulai tepat di tanggal kembali pinjaman lain (hari serah-terima sama) | Raket 2027-01-30→2027-02-01 (jadwal disetujui: 2027-01-28→2027-01-30) | HTTP 409 (bentrok) | HTTP 409; {err: {"conflict": "Raket Yonex Arcsaber sudah dipinjam pada 2027-01-28 s.d. 2027-01-30. Pilih tanggal lain.", "start_date": "Jadwal bentrok dengan peminjaman lain."}} | ✅ PASS |
| **BB-12f** | Anti-Bentrok Jadwal (BR-05) | Selesai tepat di tanggal mulai pinjaman lain | Raket 2027-01-26→2027-01-28 (jadwal disetujui: 2027-01-28→2027-01-30) | HTTP 409 (bentrok) | HTTP 409; {err: {"conflict": "Raket Yonex Arcsaber sudah dipinjam pada 2027-01-28 s.d. 2027-01-30. Pilih tanggal lain.", "start_date": "Jadwal bentrok dengan peminjaman lain."}} | ✅ PASS |
| **BB-12g** | Anti-Bentrok Jadwal (BR-05) | Jadwal sehari sesudah pinjaman lain | Raket 2027-01-31→2027-02-02 (jadwal disetujui: 2027-01-28→2027-01-30) | HTTP 200 (diterima) | HTTP 200; "transaction_id": 5, "message": "Pengajuan terkirim. Pemilik akan menanggapi dalam 2 hari."} | ✅ PASS |
| **BB-12h** | Anti-Bentrok Jadwal (BR-05) | Jadwal sehari sebelum pinjaman lain | Raket 2027-01-25→2027-01-27 (jadwal disetujui: 2027-01-28→2027-01-30) | HTTP 200 (diterima) | HTTP 200; "transaction_id": 6, "message": "Pengajuan terkirim. Pemilik akan menanggapi dalam 2 hari."} | ✅ PASS |
| **BB-12i** | Anti-Bentrok Jadwal (BR-05) | Dua pengajuan beririsan sama-sama berstatus 'diajukan' (belum disetujui) | Sari & Dewi ajukan Buku jadwal beririsan | Keduanya diterima (hanya status disetujui/dipinjam yang memblokir) | HTTP 200 & 200 | ✅ PASS |
| **BB-12j** | Anti-Bentrok Jadwal (BR-05) | Pemilik menyetujui dua pengajuan yang jadwalnya beririsan | setujui pengajuan #1 lalu #2 | #1 disetujui; #2 ditolak sistem 'Jadwal sudah terisi...' dan tetap 'diajukan' | #1 HTTP 200; #2 HTTP 400 {"error": "Jadwal sudah terisi permintaan lain yang disetujui lebih dulu."}; status #1=disetujui, #2=diajukan | ✅ PASS |
| **BB-12k** | Anti-Bentrok Jadwal (BR-05 / NFR-07) | Dua persetujuan beririsan dikirim bersamaan (race condition) | 2 request setujui paralel pada jadwal yang sama | Hanya satu yang berhasil disetujui | HTTP [200, 400]; jumlah 'disetujui'=1 | ✅ PASS |

### D. Modul Transaksi, Ulasan & Notifikasi
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-13a** | Alur Penuh Transaksi (/transaksi/[id]) | Peminjam mengajukan peminjaman (langkah 1) | Sari mengajukan Kamera, jadwal valid | Status 'diajukan'; pemilik menerima notifikasi | HTTP 200; status=diajukan; notif pemilik +1 | ✅ PASS |
| **BB-13b** | Detail Transaksi | Hak akses halaman detail transaksi | GET /transaksi/{id} oleh peminjam, pemilik, dan pihak ketiga | Peminjam & pemilik melihat detail; pihak ketiga tidak melihat data apa pun (idealnya HTTP 404) | peminjam 200 (detail tampil=True), pemilik 200, pihak ketiga HTTP 200 (data transaksi tersembunyi=True; meta robots noindex=True) | ✅ PASS |
| **BB-13c** | Detail Transaksi | Tombol aksi sesuai peran pada status 'diajukan' | Lihat halaman sebagai pemilik & peminjam | Pemilik: Setujui/Tolak; peminjam: Batalkan pengajuan | pemilik: Setujui=True, Tolak=True; peminjam: Batalkan pengajuan=True, Setujui=False | ✅ PASS |
| **BB-13d** | Alur Penuh Transaksi | Langkah 2: Pemilik menyetujui | aksi 'setujui' | HTTP 200, status → 'disetujui' | HTTP 200; "new_status": "disetujui", "message": "Permintaan disetujui. Peminjam akan diberi tahu."}; status DB=disetujui | ✅ PASS |
| **BB-13e** | Alur Penuh Transaksi | Langkah 3: Peminjam mengonfirmasi serah-terima | aksi 'serah_terima' | HTTP 200, status → 'dipinjam' | HTTP 200; "new_status": "dipinjam", "message": "Serah-terima dikonfirmasi. Status menjadi Dipinjam."}; status DB=dipinjam | ✅ PASS |
| **BB-13e2** | Status Ketersediaan | Label 'Sedang dipinjam' pada detail barang yang sedang dipinjam | Buka /barang/{id} saat status 'dipinjam' sebagai pemilik, peminjam, dan pengguna lain (Dewi) | Label tampil untuk semua pengguna | pemilik=True; peminjam=True; pengguna lain=False ⚠️ *Temuan F-01: pengguna yang tidak terlibat tidak melihat label (kebijakan RLS tabel transactions).* | ❌ FAIL |
| **BB-13e3** | Katalog (/) filter tersedia | Filter 'Hanya tersedia' menyembunyikan barang yang sedang dipinjam | /?tersedia=1 saat Kamera berstatus 'dipinjam', dibuka oleh peminjam & pengguna lain | Kamera tidak muncul di hasil filter untuk semua pengguna | muncul untuk peminjam=False; muncul untuk pengguna lain=True ⚠️ *Temuan F-01 (akar masalah sama).* | ❌ FAIL |
| **BB-13f** | Alur Penuh Transaksi | Langkah 4: Peminjam menandai dikembalikan | aksi 'tandai_kembali' | HTTP 200, status → 'menunggu_konfirmasi' | HTTP 200; "new_status": "menunggu_konfirmasi", "message": "Barang ditandai dikembalikan. Menunggu konfirmasi pemilik."}; status DB=menunggu_konfirmasi | ✅ PASS |
| **BB-13g** | Alur Penuh Transaksi | Langkah 5: Pemilik mengonfirmasi penerimaan | aksi 'konfirmasi_kembali' | HTTP 200, status → 'selesai' | HTTP 200; "new_status": "selesai", "message": "Pengembalian dikonfirmasi. Transaksi selesai dan barang kembali tersedia."}; status DB=selesai | ✅ PASS |
| **BB-13h** | Alur Penuh Transaksi | Jejak riwayat status & tanggal kembali setelah selesai | Cek transaction_events dan returned_at | Event berurutan: diajukan>disetujui>dipinjam>menunggu_konfirmasi>selesai; returned_at = hari ini | events=diajukan>disetujui>dipinjam>menunggu_konfirmasi>selesai; returned_at=2026-12-19 | ✅ PASS |
| **BB-13i** | Alur Penuh Transaksi | Barang kembali tersedia setelah transaksi selesai | Detail barang setelah 'selesai' | Label 'Sedang dipinjam' hilang; tombol Ajukan tampil | Sedang dipinjam=False; Ajukan peminjaman=True | ✅ PASS |
| **BB-13j** | Riwayat (/riwayat) | Transaksi selesai muncul di riwayat kedua pihak | GET /riwayat peminjam & pemilik | Tampil di kedua riwayat | peminjam=True; pemilik=True | ✅ PASS |
| **BB-14a** | Tolak / Batal Transaksi | Pemilik menolak pengajuan (disertai alasan) | aksi 'tolak', alasan 'Sedang dipakai' | status 'ditolak', alasan tersimpan, peminjam dinotifikasi | HTTP 200; status=ditolak; note=Sedang dipakai | ✅ PASS |
| **BB-14b** | Tolak / Batal Transaksi | Mengubah transaksi yang sudah 'ditolak' (status final) | aksi 'setujui' pada transaksi ditolak | HTTP 400, status tetap 'ditolak' | HTTP 400; {"error": "Aksi ini tidak tersedia untuk status atau peran Anda."}; status=ditolak | ✅ PASS |
| **BB-14c** | Tolak / Batal Transaksi | Peminjam membatalkan saat 'diajukan' | aksi 'batalkan' | status 'dibatalkan' | HTTP 200; status=dibatalkan | ✅ PASS |
| **BB-14d** | Tolak / Batal Transaksi | Pemilik membatalkan setelah 'disetujui' | aksi 'batalkan' oleh pemilik | status 'dibatalkan' | HTTP 200; status=dibatalkan | ✅ PASS |
| **BB-14e** | Tolak / Batal Transaksi | Peminjam membatalkan setelah 'disetujui' | aksi 'batalkan' oleh peminjam | status 'dibatalkan'; jadwal terbebas | HTTP 200; status=dibatalkan | ✅ PASS |
| **BB-14f** | Tolak / Batal Transaksi | Jadwal terbebas setelah pembatalan | Dewi ajukan jadwal yang sama dengan pinjaman yang dibatalkan | Pengajuan diterima (tidak bentrok) | transaksi baru #16, status=diajukan | ✅ PASS |
| **BB-14g** | Aturan Peran & State Machine | Peminjam mencoba menyetujui pengajuan miliknya sendiri | aksi 'setujui' | HTTP 400, status tidak berubah | HTTP 400; {"error": "Aksi ini tidak tersedia untuk status atau peran Anda."}; status=diajukan | ✅ PASS |
| **BB-14h** | Aturan Peran & State Machine | Pemilik mencoba 'batalkan' saat status 'diajukan' | aksi 'batalkan' | HTTP 400, status tidak berubah | HTTP 400; {"error": "Aksi ini tidak tersedia untuk status atau peran Anda."}; status=diajukan | ✅ PASS |
| **BB-14i** | Aturan Peran & State Machine | Pemilik mencoba 'tandai_kembali' sebelum dipinjam | aksi 'tandai_kembali' | HTTP 400, status tidak berubah | HTTP 400; {"error": "Aksi ini tidak tersedia untuk status atau peran Anda."}; status=diajukan | ✅ PASS |
| **BB-14j** | Aturan Peran & State Machine | Melompati langkah: 'konfirmasi_kembali' saat 'diajukan' | aksi 'konfirmasi_kembali' | HTTP 400, status tidak berubah | HTTP 400; {"error": "Aksi ini tidak tersedia untuk status atau peran Anda."}; status=diajukan | ✅ PASS |
| **BB-14k** | Aturan Peran & State Machine | Pihak ketiga mencoba menyetujui transaksi orang lain | aksi 'setujui' | HTTP 400, status tidak berubah | HTTP 400; {"error": "Transaksi tidak ditemukan."}; status=diajukan | ✅ PASS |
| **BB-14l** | Aturan Peran & State Machine | Aksi tidak dikenal | aksi 'hapus_semua' | HTTP 400 'Aksi tidak dikenal.' | HTTP 400; {"error": "Aksi tidak dikenal."} | ✅ PASS |
| **BB-14m** | Aturan Peran & State Machine | Transaksi tidak ada | tx id 999999 | HTTP 400 'Transaksi tidak ditemukan.' | HTTP 400; {"error": "Transaksi tidak ditemukan."} | ✅ PASS |
| **BB-14n** | Aturan Peran & State Machine | 'serah_terima' sebelum disetujui | aksi 'serah_terima' saat 'diajukan' | HTTP 400 | HTTP 400; status=diajukan | ✅ PASS |
| **BB-15a** | Ulasan (/transaksi/[id]/ulasan) | Memberi ulasan sebelum transaksi selesai (BR-07) | POST review pada transaksi 'diajukan' | HTTP 400 'Ulasan hanya dapat diberikan setelah transaksi selesai.' | HTTP 400; {"error": "Ulasan hanya dapat diberikan setelah transaksi selesai."} | ✅ PASS |
| **BB-15b1** | Ulasan | Rating di luar aturan | rating=0 | HTTP 400 'Pilih penilaian bintang 1 sampai 5.' | HTTP 400; {err: {"rating": "Pilih penilaian bintang 1 sampai 5."}} | ✅ PASS |
| **BB-15b2** | Ulasan | Rating di luar aturan | rating=6 | HTTP 400 'Pilih penilaian bintang 1 sampai 5.' | HTTP 400; {err: {"rating": "Pilih penilaian bintang 1 sampai 5."}} | ✅ PASS |
| **BB-15b3** | Ulasan | Rating di luar aturan | rating=3.5 | HTTP 400 'Pilih penilaian bintang 1 sampai 5.' | HTTP 400; {err: {"rating": "Pilih penilaian bintang 1 sampai 5."}} | ✅ PASS |
| **BB-15b4** | Ulasan | Rating di luar aturan | rating='abc' | HTTP 400 'Pilih penilaian bintang 1 sampai 5.' | HTTP 400; {err: {"rating": "Pilih penilaian bintang 1 sampai 5."}} | ✅ PASS |
| **BB-15b5** | Ulasan | Rating di luar aturan | rating=None | HTTP 400 'Pilih penilaian bintang 1 sampai 5.' | HTTP 400; {err: {"rating": "Pilih penilaian bintang 1 sampai 5."}} | ✅ PASS |
| **BB-15c** | Ulasan | Pihak ketiga memberi ulasan pada transaksi orang lain | POST review oleh Dewi | HTTP 404 | HTTP 404; {"error": "Transaksi tidak ditemukan."} | ✅ PASS |
| **BB-15d** | Ulasan | Peminjam memberi ulasan 5 bintang + komentar setelah selesai | rating=5, komentar 'Pemilik ramah dan kamera bagus' | HTTP 200; tersimpan untuk pemilik; tampil di halaman /profil pemilik | HTTP 200; "message": "Terima kasih, ulasan Anda tersimpan."}; DB=5\|Pemilik ramah dan kamera bagus\|true; tampil di /profil pemilik=True | ✅ PASS |
| **BB-15e** | Ulasan | Ulasan tampil di halaman detail barang (sesuai template Sprint 5) | Buka /barang/{id} setelah ada ulasan | Ulasan terlihat di detail barang | Komentar tampil di detail barang=False ⚠️ *Lihat temuan F-03: ulasan hanya tampil di /profil.* | ❌ FAIL |
| **BB-15f** | Ulasan | Ulasan ganda pada transaksi yang sama oleh penulis yang sama | POST review kedua oleh Sari | HTTP 400 'Anda sudah memberi ulasan...' | HTTP 400; {"error": "Anda sudah memberi ulasan untuk transaksi ini."}; jumlah di DB=1 | ✅ PASS |
| **BB-15g** | Ulasan | Pemilik juga dapat mengulas peminjam | POST review oleh pemilik, rating 4 | HTTP 200; tampil di /profil peminjam | HTTP 200; tampil=True | ✅ PASS |
| **BB-15h** | Ulasan | Halaman form ulasan dapat dibuka | GET /transaksi/{id}/ulasan oleh pihak terkait | HTTP 200 atau pengalihan (sudah mengulas) | HTTP 200 | ✅ PASS |
| **BB-16a** | Notifikasi (/notifikasi) | Notifikasi muncul sesuai aksi transaksi | Setelah alur BB-13/14, buka /notifikasi peminjam | Daftar berisi pesan transaksi (mis. disetujui) | jumlah notif Sari=10; HTTP 200; contoh='Permintaan Anda untuk Raket Yonex Arcsaber disetujui oleh Budi Pemilik Baru.'; tampil di halaman=True | ✅ PASS |
| **BB-16b** | Notifikasi | Menandai satu notifikasi sebagai dibaca | POST /api/notifications/{id}/read | HTTP 200 + URL tujuan; belum dibaca berkurang 1 | HTTP 200; "url": "/transaksi/4"}; belum dibaca 10 → 9 | ✅ PASS |
| **BB-16c** | Notifikasi | Membaca notifikasi milik pengguna lain | POST read oleh Dewi pada notif Sari | HTTP 404 | HTTP 404; {"error": "Notifikasi tidak ditemukan."} | ✅ PASS |
| **BB-16d** | Notifikasi | Tandai semua dibaca | POST /api/notifications/read-all | Belum dibaca menjadi 0 | HTTP 200; belum dibaca 9 → 0 | ✅ PASS |
| **BB-16e** | Notifikasi | Tandai semua dibaca tidak memengaruhi pengguna lain | read-all oleh Sari | Notifikasi belum dibaca milik Dewi tidak berubah | belum dibaca Dewi: 0 → 0 | ✅ PASS |
| **BB-16f** | Notifikasi | ID notifikasi tidak ada | id 999999 | HTTP 404 | HTTP 404 | ✅ PASS |

### E. Modul Admin
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-17a-1** | Dashboard Admin | Mahasiswa biasa membuka /admin-panel | GET tanpa role admin | Tidak dapat melihat konten admin; dialihkan ke / | HTTP 200; pengalihan ke / (meta refresh)=True; konten admin bocor=False | ✅ PASS |
| **BB-17a-2** | Dashboard Admin | Mahasiswa biasa membuka /admin-panel/kategori | GET tanpa role admin | Tidak dapat melihat konten admin; dialihkan ke / | HTTP 200; pengalihan ke / (meta refresh)=True; konten admin bocor=False | ✅ PASS |
| **BB-17a-3** | Dashboard Admin | Mahasiswa biasa membuka /admin-panel/moderasi | GET tanpa role admin | Tidak dapat melihat konten admin; dialihkan ke / | HTTP 200; pengalihan ke / (meta refresh)=True; konten admin bocor=False | ✅ PASS |
| **BB-17b-1** | Dashboard Admin | Mahasiswa biasa memanggil API /api/admin/categories | Tanpa role admin | HTTP 403 'Akses khusus admin.' | HTTP 403; {"error": "Akses khusus admin."} | ✅ PASS |
| **BB-17b-2** | Dashboard Admin | Mahasiswa biasa memanggil API /api/admin/users/993c1fd8-11a2-4493-ad60-116d356fec45/toggle | Tanpa role admin | HTTP 403 'Akses khusus admin.' | HTTP 403; {"error": "Akses khusus admin."} | ✅ PASS |
| **BB-17b-3** | Dashboard Admin | Mahasiswa biasa memanggil API /api/admin/items/1/toggle | Tanpa role admin | HTTP 403 'Akses khusus admin.' | HTTP 403; {"error": "Akses khusus admin."} | ✅ PASS |
| **BB-17c** | Dashboard Admin (/admin-panel) | Admin membuka dashboard statistik | Login admin, GET /admin-panel | HTTP 200; statistik pengguna/barang/transaksi sesuai database | HTTP 200; DB: pengguna=6, barang=6, transaksi=17; angka tampil: True | ✅ PASS |
| **BB-17d** | Kategori (/admin-panel/kategori) | Admin menambah kategori baru | name 'Alat Musik' | HTTP 200; kategori tersimpan dengan slug otomatis | HTTP 200; "message": "Kategori ditambahkan."}; slug=alat-musik | ✅ PASS |
| **BB-17e** | Kategori | Menambah kategori dengan nama yang sudah ada (beda huruf besar/kecil) | name 'alat musik' | HTTP 400 'Nama kategori sudah ada.' | HTTP 400; {err: {"name": "Nama kategori sudah ada."}} | ✅ PASS |
| **BB-17f** | Kategori | Menambah kategori dengan nama kosong | name '   ' | HTTP 400 'Nama kategori wajib diisi.' | HTTP 400; {err: {"name": "Nama kategori wajib diisi."}} | ✅ PASS |
| **BB-17g** | Kategori | Mengubah nama kategori | name 'Alat Musik & Seni' | HTTP 200; nama berubah | HTTP 200; DB=Alat Musik & Seni | ✅ PASS |
| **BB-17h** | Kategori | Mengubah nama menjadi nama kategori lain yang sudah ada | name 'elektronik' | HTTP 400 'Nama kategori sudah ada.' | HTTP 400; {"error": "Nama kategori sudah ada."} | ✅ PASS |
| **BB-17i** | Kategori | Menghapus kategori yang masih dipakai barang | DELETE kategori Elektronik | HTTP 400 'Kategori yang masih dipakai... tidak dapat dihapus.' | HTTP 400; {"error": "Kategori yang masih dipakai barang tidak dapat dihapus."} | ✅ PASS |
| **BB-17j** | Kategori | Menghapus kategori yang tidak dipakai | DELETE kategori 'Alat Musik & Seni' | HTTP 200; kategori terhapus | HTTP 200; "message": "Kategori dihapus."} | ✅ PASS |
| **BB-18a** | Moderasi (/admin-panel/moderasi) | Admin menonaktifkan akun pengguna | POST /api/admin/users/{id}/toggle | is_active=false; pengguna tidak bisa login; sesi lama kehilangan akses | HTTP 200; "is_active": false, "message": "Akun dinonaktifkan. Pengguna tidak dapat masuk."}; DB=f; login baru HTTP 403; sesi lama: halaman -> 200, API -> 401 | ✅ PASS |
| **BB-18b** | Moderasi | Barang milik akun nonaktif tetap tampil di katalog? (perilaku yang diamati) | Katalog dibuka Sari saat akun Rudi nonaktif | Dicatat sebagai pengamatan | 'Barang Rudi' tampil di katalog=True | ✅ PASS |
| **BB-18c** | Moderasi | Admin mengaktifkan kembali akun | toggle kedua | is_active=true; pengguna dapat login lagi | HTTP 200; "is_active": true, "message": "Akun diaktifkan."}; login HTTP 200 | ✅ PASS |
| **BB-18d** | Moderasi | Admin menonaktifkan akun admin sendiri | toggle pada id admin | HTTP 400, akun tetap aktif | HTTP 400; {"error": "Akun admin tidak dapat dinonaktifkan dari halaman ini."}; DB=t | ✅ PASS |
| **BB-18e** | Moderasi | Toggle pengguna yang tidak ada | uuid nol | HTTP 404 | HTTP 404; {"error": "Pengguna tidak ditemukan."} | ✅ PASS |
| **BB-18f** | Moderasi | Toggle dengan ID bukan UUID | id 'bukan-uuid' | Ditangani dengan error terkendali (bukan HTTP 500) | HTTP 404; {"error": "Pengguna tidak ditemukan."} | ✅ PASS |
| **BB-18g** | Moderasi | Admin menonaktifkan barang | POST /api/admin/items/{id}/toggle | is_active=false; hilang dari katalog; pengguna lain tidak melihat detail; pemilik & admin tetap melihat | HTTP 200; "is_active": false, "message": "Barang dinonaktifkan dan tidak tampil di katalog."}; di katalog=False; detail: pengguna lain tersembunyi=True, pemilik terlihat=True, admin terlihat=True | ✅ PASS |
| **BB-18h** | Moderasi | Mengajukan pinjaman pada barang yang dinonaktifkan admin | POST /api/transactions | Ditolak ('Barang ini sedang tidak tersedia.' / tidak ditemukan) | HTTP 400; {"error": "Barang ini sedang tidak tersedia."} | ✅ PASS |
| **BB-18i** | Moderasi | Admin mengaktifkan kembali barang | toggle kedua | Barang tampil lagi di katalog | HTTP 200; di katalog=True | ✅ PASS |
| **BB-18j** | Moderasi | Halaman moderasi memuat daftar pengguna & barang | GET /admin-panel/moderasi sebagai admin | HTTP 200; nama pengguna & barang tampil | HTTP 200; 'Rudi Moderasi'=True; 'Barang Rudi'=True | ✅ PASS |

### F. Pengujian Tambahan (Kedaluwarsa Otomatis & Navigasi)
| ID | Fitur | Skenario Pengujian | Input / Data Uji | Hasil yang Diharapkan (Expected) | Hasil Aktual (Actual) | Status |
|---|---|---|---|---|---|---|
| **BB-19a** | Kedaluwarsa Otomatis (BR-06) | Memanggil endpoint cron tanpa token | POST /api/cron/expire-requests tanpa header | HTTP 401 | HTTP 401; {"error": "Unauthorized"} | ✅ PASS |
| **BB-19b** | Kedaluwarsa Otomatis (BR-06) | Memanggil endpoint cron dengan token salah | Bearer salah | HTTP 401 | HTTP 401 | ✅ PASS |
| **BB-19c** | Kedaluwarsa Otomatis (BR-06) | Pengajuan > 2 hari belum diproses otomatis dibatalkan | 1 pengajuan berumur 3 hari, 1 pengajuan berumur 1 hari | Yang 3 hari → 'dibatalkan' + notifikasi ke peminjam & pemilik; yang 1 hari tetap 'diajukan' | HTTP 200; "expired_count": 1}; status umur-3-hari=dibatalkan; umur-1-hari=diajukan; notif Sari +1, pemilik +1 | ✅ PASS |
| **BB-19d** | Kedaluwarsa Otomatis (BR-06) | Menjalankan cron dua kali berturut-turut (idempoten) | Panggilan kedua | expired_count=0, tidak ada duplikasi notifikasi | HTTP 200; "expired_count": 0} | ✅ PASS |
| **BB-20a** | Navigasi Halaman | Seluruh halaman utama dapat dibuka oleh pengguna yang login | GET 11 halaman utama sebagai pemilik | Semua HTTP 200 | /=200, /barang-saya=200, /peminjaman=200, /permintaan-masuk=200, /riwayat=200, /notifikasi=200, /profil=200, /barang/1=200, /barang/1/ajukan=200, /barang-saya/tambah=200, /barang-saya/1/ubah=200 | ✅ PASS |
| **BB-20b** | Navigasi Halaman | Halaman admin dapat dibuka oleh admin | GET 3 halaman admin | Semua HTTP 200 | /admin-panel=200, /admin-panel/kategori=200, /admin-panel/moderasi=200 | ✅ PASS |
| **BB-20c** | Navigasi Halaman | Detail barang dengan ID tidak valid / tidak ada | GET /barang/abc dan /barang/999999 | Halaman 'tidak ditemukan' (tanpa error 500) | /barang/abc HTTP 200; /barang/999999 HTTP 200 | ✅ PASS |
| **BB-20d** | Navigasi Halaman | URL yang tidak ada | GET /halaman-tidak-ada | HTTP 404 | HTTP 404 | ✅ PASS |
| **BB-20e** | Logout | Keluar dari aplikasi lalu mengakses beranda | POST /api/auth/logout lalu GET / | Dialihkan ke /masuk | HTTP 307; Location=/masuk | ✅ PASS |

---

## 5. Temuan (Defect & Catatan)

### F-01 — Status "Sedang dipinjam" & filter "Hanya tersedia" tidak akurat bagi pengguna yang tidak terlibat transaksi  *(Severity: Sedang)*

- **Uji terkait:** `BB-13e2`, `BB-13e3` (❌ FAIL)
- **Langkah:** (1) Pemilik menyetujui pengajuan dan peminjam mengonfirmasi serah-terima sehingga status `dipinjam`. (2) Login sebagai pengguna lain yang tidak terlibat. (3) Buka `/barang/[id]` dan `/?tersedia=1`.
- **Hasil yang diharapkan:** Barang berlabel **Sedang dipinjam/Dipinjam** dan **tidak muncul** pada filter *Hanya tersedia*.
- **Hasil aktual:** Pemilik dan peminjam melihat label dengan benar, tetapi pengguna lain melihat **Tersedia** + tombol *Ajukan peminjaman*, dan barang **tetap muncul** pada filter *Hanya tersedia*. Kartu di katalog (`ItemCard`) memakai nilai yang sama sehingga ikut menampilkan "Tersedia".
- **Dugaan akar masalah:** `getCatalogData` dan `getItemDetail` (`src/lib/services/queries.ts`) menghitung `on_loan` dengan membaca tabel `transactions` memakai klien pengguna, sementara policy RLS `transactions_select_involved_or_admin` hanya mengizinkan peminjam, pemilik, dan admin membaca baris transaksi. Bagi pihak lain hasilnya selalu kosong, sehingga `on_loan = false`.
- **Saran perbaikan:** Hitung status `on_loan` lewat klien `service_role` (hanya mengambil `item_id`), atau lewat view/RPC `SECURITY DEFINER` yang hanya mengembalikan daftar `item_id` yang sedang dipinjam.

### F-02 — Pengalihan/“tidak ditemukan” pada halaman dikirim dengan HTTP 200  *(Severity: Rendah, tidak ada kebocoran data)*

- **Uji terkait:** `BB-13b`, `BB-17a` (✅ PASS dengan catatan)
- **Pengamatan:** Saat mahasiswa biasa membuka `/admin-panel*`, atau membuka `/transaksi/[id]` milik orang lain, server membalas **HTTP 200**. Untuk akses admin, pengalihan ke `/` dikirim sebagai `<meta http-equiv="refresh">`; untuk transaksi orang lain, isi halaman adalah halaman "tidak ditemukan" dengan `noindex`. Tidak ada data admin/transaksi yang bocor pada kedua kasus.
- **Dugaan penyebab:** Adanya `src/app/loading.tsx` membuat halaman di-stream, sehingga `redirect()` dan `notFound()` di dalam Server Component terjadi setelah header HTTP 200 terkirim. (Pengalihan tanpa login oleh `middleware.ts` tetap benar: HTTP 307.)
- **Saran:** Cek peran/kepemilikan di `middleware.ts` atau `layout.tsx`, atau pindahkan `loading.tsx` ke level segmen tertentu bila kode status yang akurat dibutuhkan.

### F-03 — Ulasan tidak tampil di halaman detail barang (dokumen tidak sinkron dengan aplikasi)  *(Severity: Rendah)*

- **Uji terkait:** `BB-15e` (❌ FAIL)
- **Hasil aktual:** Ulasan yang disimpan benar dan tampil di halaman **/profil** pihak yang diulas (`BB-15d`, `BB-15g`), tetapi **tidak** tampil di `/barang/[id]`.
- **Ketidaksesuaian:** `Sprint-5/Final-Testing-Report.md` (BB-15) dan `Sprint-5/User-Manual.md` baris 29 menyebut ulasan muncul di detail barang. Rencana mockup Sprint 2 (M03) menempatkan ringkasan ulasan di Profil.
- **Saran:** Samakan dokumentasi dengan perilaku aplikasi (ulasan di Profil), atau tambahkan daftar ulasan pemilik di halaman detail barang.

### Catatan Pengamatan (Bukan Kegagalan)

| No | Pengamatan | Uji Terkait |
|---|---|---|
| O-01 | Pengecekan bentrok bersifat **inklusif**: pengajuan yang tanggal mulainya sama dengan tanggal kembali pinjaman lain (atau sebaliknya) dianggap bentrok. Sesuai logika RPC `start_date <= p_end AND end_date >= p_start`; perlu dipastikan sesuai kesepakatan bisnis. | BB-12e, BB-12f |
| O-02 | Menonaktifkan akun pengguna **tidak** menyembunyikan barang miliknya dari katalog; admin harus menonaktifkan barangnya secara terpisah. | BB-18b |
| O-03 | Dua pengajuan beririsan yang sama-sama `diajukan` boleh masuk; yang kedua baru ditolak saat pemilik mencoba menyetujuinya. | BB-12i, BB-12j |
| O-04 | Kedaluwarsa otomatis (BR-06) hanya berjalan bila endpoint cron dipanggil terjadwal. Tidak ditemukan `vercel.json` / konfigurasi jadwal di repositori. | BB-19c |
| O-05 | Dua persetujuan paralel pada jadwal bentrok ditangani benar oleh `SELECT … FOR UPDATE`: hanya satu berhasil. | BB-12k |
| O-06 | Validasi magic bytes menolak file teks yang menyamar sebagai PNG, dan batas 2 MB berlaku tepat (2.097.152 byte diterima, +1 byte ditolak). | BB-08c, BB-08d, BB-08e |

---

## 6. Kesimpulan

- **Pengujian Otomatis:** `typecheck`, `test:domain`, dan `build` **PASS**.
- **Pengujian Black Box:** **162 dari 165 skenario PASS** (98.2%). Alur utama (registrasi, login, katalog, pengajuan, aturan bisnis BR-02 s.d. BR-07, state machine transaksi, ulasan, notifikasi, admin, kedaluwarsa otomatis) berjalan sesuai spesifikasi.
- **Perlu ditindaklanjuti sebelum rilis akhir:** **F-01** (akurasi status "Sedang dipinjam"). **F-03** cukup diselesaikan dengan menyelaraskan dokumen atau UI. **F-02** bersifat opsional.
- **Belum tercakup:** uji tampilan di browser nyata (visual/responsif/aksesibilitas), uji pada URL Vercel + project Supabase produksi, dan uji beban.
- **Lampiran Bukti:** Skrip pengujian dapat dijalankan ulang; screenshot UI disarankan ditambahkan secara manual pada `Sprint-5/screenshots/` untuk skenario yang bersifat visual.
