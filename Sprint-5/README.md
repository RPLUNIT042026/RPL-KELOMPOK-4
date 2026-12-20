# Sprint 5 – Final Testing & Deployment Preparation (Desember)

**Proyek:** BorrowMate — Platform Peminjaman Barang Antar Mahasiswa  
**Kelompok:** Kelompok 4 (RPL)  
**Fokus Sprint 5:** Finalisasi produk, pengujian keseluruhan sistem, penyelesaian bug, persiapan deployment, dan penyusunan dokumentasi akhir.

---

## Checklist Deliverables Sprint 5

Sesuai *Panduan Pengumpulan Final Project*, berikut daftar artefak Sprint 5 beserta tautannya:

| No | Deliverable | Status | Lokasi / Tautan |
|----|-------------|--------|-----------------|
| 1 | **Final Product Release** | Siap (Build Lulus) | Aplikasi di [`Sprint-4/borrowmate-nextjs`](../Sprint-4/borrowmate-nextjs) |
| 2 | **Final Testing Report** | Selesai | [`Final-Testing-Report.md`](./Final-Testing-Report.md) |
| 3 | **Bug Fixing Report** | Selesai | [`Bug-Fixing-Report.md`](./Bug-Fixing-Report.md) |
| 4 | **Deployment (Tautan Aplikasi)** | Menunggu URL Live | Panduan deploy di [`Project-Documentation.md`](./Project-Documentation.md#5-panduan-deployment-vercel--supabase) |
| 5 | **User Manual** | Selesai | [`User-Manual.md`](./User-Manual.md) |
| 6 | **Final Source Code** | Perlu Commit & Push | Repository GitHub `RPL-Kelompok-4` |
| 7 | **Project Documentation** | Selesai | [`Project-Documentation.md`](./Project-Documentation.md) |

---

## Tautan Penting (Lengkapi Sebelum Pengumpulan)

- **Repository GitHub:** `https://github.com/Xzen-tech/RPL-Kelompok-4` *(sesuaikan jika berbeda)*
- **Tautan Deployment (Vercel):** `https://<nama-proyek>.vercel.app` *(isi setelah deploy selesai)*
- **Tautan Figma (UI/UX):** `https://www.figma.com/...` *(isi dari Sprint 1 / pastikan dapat diakses dosen)*

---

## Catatan Verifikasi Teknis Terbaru

- **TypeScript (`npm run typecheck`):** Lulus (`exit code 0`)
- **Domain Unit Test (`npm run test:domain`):** Lulus (`2/2` test case)
- **Production Build (`npm run build`):** Lulus (`26/26` halaman & seluruh API route berhasil dikompilasi)
- **Lint (`npm run lint`):** Memerlukan konfigurasi ESLint non-interaktif (`eslint.config.mjs` / `.eslintrc.json`) jika ingin dijalankan di CI/CD.
