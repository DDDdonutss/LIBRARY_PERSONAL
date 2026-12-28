# Personal Library Management

Aplikasi web untuk mengelola koleksi buku pribadi dengan dukungan banyak akun. Setiap pengguna dapat mendaftar, login, lalu menambah, melihat, mengubah, menghapus, mencari (berdasarkan judul atau penulis), memfilter, dan mengurutkan buku miliknya sendiri, memperbarui status membaca beserta tanggal mulai dan selesainya, memberi rating dan catatan, mencatat tahun terbit, jumlah halaman, dan ISBN, mengekspor dan mengimpor koleksinya sebagai file CSV, serta mencetak daftar bukunya sebagai laporan atau PDF. Status atau kategori banyak buku bisa diubah sekaligus, dan banyak buku bisa dihapus sekaligus. Aplikasi memperingatkan sebelum buku yang sama tersimpan dua kali. Nama dan password bisa diganti, dan akun bisa dihapus, di halaman Akun. Tampilan bisa terang, gelap, atau mengikuti tema perangkat.

## Technology Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS 4) |
| Backend | NestJS 12 (REST API) |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Authentication | JWT |
| Testing | Bruno, Vitest (unit test backend dan frontend, e2e backend), GitHub Actions (CI backend dan frontend) |

## Project Status

| Bagian | Status |
|---|---|
| Backend | ✅ Selesai untuk scope PRD v1.14 (termasuk `GET /books/stats` untuk dashboard, urutan, pencarian penulis, dan filter tanpa kategori di `GET /books`, perubahan dan penghapusan banyak buku sekaligus, ekspor dan impor CSV, tanggal mulai dan selesai baca, rating, catatan, dan data terbitan, serta ganti nama, ganti password, dan hapus akun) — semua endpoint diimplementasikan dan diuji |
| Frontend | ✅ Semua halaman selesai (issue #29–#34): daftar akun, masuk, keluar, kelola buku (cari judul atau penulis, filter, urutkan, pindah halaman, ubah status, ubah dan hapus banyak buku sekaligus, tanggal baca, rating, catatan, dan data terbitan, ekspor dan impor CSV, cetak laporan, peringatan buku ganda), dashboard yang setiap angkanya membuka daftar bukunya, dan akun (ganti nama, ganti password, hapus akun), dengan tema terang, gelap, atau ikuti sistem. Pencarian, filter, urutan, dan halaman tersimpan di alamat. `npm run lint`, `npm test` (295 unit test), dan `npm run build` lolos dan dijalankan CI |
| Integrasi frontend–backend | ✅ Alur lengkap diuji di browser terhadap backend dan database lokal, termasuk isolasi data antar-akun dan penanganan error |

Rincian progres dan bukti pengujian: [`docs/IMPLEMENTATION-LOG.md`](docs/IMPLEMENTATION-LOG.md).

## Project Structure

```text
personal-library-management/
├── backend/   # REST API NestJS — lihat backend/README.md
├── frontend/  # Aplikasi Next.js — lihat frontend/README.md
├── docs/      # Dokumentasi proyek
└── AGENTS.md  # Aturan untuk agen AI, mis. Antigravity
```

## Quick Start (Backend)

Prasyarat: Node.js 22.12+, PostgreSQL 14+.

```bash
git clone https://github.com/DDDdonutss/LIBRARY_PERSONAL.git
cd LIBRARY_PERSONAL/backend
npm install
cp .env.example .env          # lalu isi DATABASE_URL dan JWT_SECRET
npm run db:migrate
npm run db:seed
npm run start:dev
```

API tersedia di `http://localhost:3001/api/v1`. Panduan lengkap (termasuk pembuatan database, memperbarui versi yang sudah terpasang, dan pengujian): [`backend/README.md`](backend/README.md).

## Quick Start (Frontend)

Jalankan backend lebih dulu, lalu dari terminal kedua:

```bash
cd LIBRARY_PERSONAL/frontend
npm install
cp .env.example .env.local    # berisi NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
npm run dev
```

Buka `http://localhost:3000` (port ini wajib karena CORS backend hanya mengizinkannya). Panduan lengkap: [`frontend/README.md`](frontend/README.md).

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Kebutuhan produk, aturan bisnis, scope |
| [`docs/API-CONTRACT.md`](docs/API-CONTRACT.md) | Kontrak REST API untuk frontend |
| [`docs/JOBDESK-PANJI.md`](docs/JOBDESK-PANJI.md) | Tanggung jawab backend, database, dan integrasi |
| [`docs/IMPLEMENTATION-LOG.md`](docs/IMPLEMENTATION-LOG.md) | Riwayat implementasi, verifikasi, dan keputusan teknis |
| [`docs/RIWAYAT-COMMIT.md`](docs/RIWAYAT-COMMIT.md) | Penjelasan setiap commit di `main` dalam bahasa Indonesia, per PR |
| [`AGENTS.md`](AGENTS.md) | Aturan kerja untuk agen AI: izin, berkas yang dijaga, kode, commit, dokumen, dan pemeriksaan |


## Alur Kontribusi

1. Buat branch dari `main` (mis. `feature/frontend-books`).
2. Commit perubahan yang fokus pada satu tugas.
3. Push branch dan buat Pull Request ke `main`.
4. Merge setelah direview Team Lead, dengan **"Create a merge commit"**.

Jangan commit file `.env`. Perubahan kontrak API wajib diinformasikan ke tim dan dicatat di `docs/API-CONTRACT.md`.

Kode ditulis tanpa komentar (clean code): maksud kode disampaikan lewat nama yang jelas, fungsi kecil, dan tes.

## Team

| Peran | Anggota |
|---|---|
| Team Lead, Backend, Database, Integration | Panji |
| Frontend Developer | X |
