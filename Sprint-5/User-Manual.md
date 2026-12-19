# User Manual — Aplikasi BorrowMate

**BorrowMate** adalah aplikasi web peminjaman barang antar mahasiswa berbasis kesepakatan (tanpa pembayaran dan tanpa pengiriman barang).

---

## 1. Memulai & Autentikasi

### A. Mendaftar Akun Baru
1. Buka halaman **Daftar** (`/daftar`).
2. Masukkan **Nama Lengkap**, **NIM**, **Email**, dan **Kata Sandi**.
3. Klik tombol **Daftar**. Setelah berhasil, Anda dapat langsung masuk ke aplikasi.

### B. Masuk (Login)
1. Buka halaman **Masuk** (`/masuk`).
2. Masukkan **NIM atau Email** beserta **Kata Sandi**.
3. *(Opsional untuk demo)* Anda juga dapat menggunakan tombol **Masuk Mode Demo** jika ingin mencoba alur aplikasi dengan cepat tanpa membuat akun baru.

### C. Mengelola Profil
- Buka menu **Profil** (`/profil`) untuk melihat atau memperbarui informasi akun Anda.

---

## 2. Panduan Peminjam (Mencari & Meminjam Barang)

### A. Mencari Barang di Katalog
1. Buka halaman **Beranda / Katalog** (`/`).
2. Gunakan kolom pencarian untuk mencari nama barang, atau filter berdasarkan **Kategori** dan **Ketersediaan**.
3. Klik kartu barang untuk melihat detail lengkap, foto, deskripsi, dan ulasan pemilik (`/barang/[id]`).

### B. Mengajukan Peminjaman
1. Pada halaman detail barang, klik **Ajukan Peminjaman** (`/barang/[id]/ajukan`).
2. Pilih **Tanggal Pinjam** dan **Tanggal Kembali** (maksimal durasi peminjaman **7 hari**, dan tanggal kembali harus setelah tanggal pinjam).
3. Tambahkan catatan jika diperlukan, lalu kirim pengajuan.
   - *Catatan:* Anda tidak dapat meminjam barang milik sendiri, dan sistem otomatis menolak tanggal yang bentrok dengan jadwal pinjaman lain.

### C. Memantau Status & Mengembalikan Barang
1. Buka menu **Peminjaman** (`/peminjaman`) untuk melihat daftar pengajuan Anda.
2. Klik salah satu transaksi untuk membuka detailnya (`/transaksi/[id]`):
   - Saat status **Diajukan** atau **Disetujui**, Anda dapat membatalkan jika ada perubahan rencana.
   - Saat barang sudah diterima secara langsung, lakukan konfirmasi **Serah Terima** sehingga status menjadi **Dipinjam**.
   - Setelah selesai menggunakan barang dan mengembalikannya, klik **Tandai Kembali** (status menjadi **Menunggu Konfirmasi** pemilik).
3. Setelah pemilik mengonfirmasi pengembalian (status **Selesai**), buka halaman **Beri Ulasan** (`/transaksi/[id]/ulasan`) untuk memberikan rating 1–5 bintang dan komentar.

---

## 3. Panduan Pemilik Barang (Menyewakan/Meminjamkan Barang)

### A. Menambahkan & Mengelola Barang
1. Buka menu **Barang Saya** (`/barang-saya`).
2. Klik **Tambah Barang** (`/barang-saya/tambah`), isi nama, kategori, deskripsi, dan unggah foto (**JPG/PNG maksimal 2 MB**).
3. Untuk mengubah detail atau menyembunyikan barang sementara dari katalog, buka **Ubah** (`/barang-saya/[id]/ubah`) atau gunakan tombol toggle visibilitas.

### B. Memproses Permintaan Masuk
1. Buka menu **Permintaan Masuk** (`/permintaan-masuk`).
2. Buka detail transaksi (`/transaksi/[id]`):
   - Klik **Setujui** atau **Tolak** pada pengajuan berstatus **Diajukan**.
   - Lakukan **Serah Terima** saat barang diserahkan ke peminjam.
   - Setelah peminjam menandai barang kembali (**Menunggu Konfirmasi**), periksa kondisi barang lalu klik **Konfirmasi Kembali** agar transaksi berstatus **Selesai**.

---

## 4. Notifikasi & Riwayat

- **Notifikasi (`/notifikasi`):** Menampilkan pemberitahuan perubahan status pengajuan, persetujuan, serah-terima, hingga pengembalian. Klik notifikasi untuk menandai sudah dibaca atau gunakan **Tandai Semua Dibaca**.
- **Riwayat (`/riwayat`):** Menampilkan arsip transaksi yang sudah selesai, ditolak, atau dibatalkan.

---

## 5. Panduan Admin

Hanya akun dengan peran `admin` yang dapat mengakses menu admin:

1. **Dashboard Admin (`/admin-panel`):** Melihat ringkasan statistik pengguna, barang, dan transaksi.
2. **Kelola Kategori (`/admin-panel/kategori`):** Menambah, mengubah, atau menghapus kategori barang.
3. **Moderasi (`/admin-panel/moderasi`):** Mengaktifkan atau menonaktifkan akun pengguna maupun barang yang melanggar ketentuan.
