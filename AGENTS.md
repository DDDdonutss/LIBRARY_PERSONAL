# Aturan untuk Agen AI

Berlaku untuk setiap agen AI yang bekerja di repository ini. Antigravity membacanya otomatis bila folder yang dibuka adalah akar repository.

Personal Library Management adalah aplikasi web untuk mencatat koleksi buku pribadi. Backend (NestJS, Prisma, PostgreSQL) ada di `backend/`, frontend (Next.js) ada di `frontend/`.

## Mulai dari sini

1. Pekerjaan berikutnya ada di bagian "Pekerjaan Tersisa" di akhir `docs/IMPLEMENTATION-LOG.md`. Entri-entri terakhir di atasnya menjelaskan keadaan terkini.
2. Cara memasang, menjalankan, dan menguji ada di `README.md`, `backend/README.md`, dan `frontend/README.md`.
3. Versi framework di sini bisa lebih baru daripada yang Anda kenal. Sebelum mengubah backend, baca `backend/AGENTS.md`. Sebelum mengubah frontend, baca `frontend/AGENTS.md` dan panduan yang terkait di `frontend/node_modules/next/dist/docs/`. Antigravity tidak memuat kedua berkas itu secara otomatis.
4. Bila ada `docs/MASTER-PROMPT.md` (dokumen lokal Team Lead, tidak ikut di Git), aturan di berkas ini lebih baru dan didahulukan bila isinya berbeda.

Jawab Team Lead dalam bahasa Indonesia yang sederhana. Jelaskan apa yang berubah dan alasannya, supaya Team Lead bisa menjelaskannya kembali.

## Izin

Pekerjaan yang sudah disepakati boleh diteruskan tanpa bertanya di setiap langkah. Yang berikut selalu menunggu izin Team Lead:

- push, membuat PR, merge, menghapus branch, atau menambah remote;
- perintah yang menghapus atau menulis ulang data atau riwayat, mis. `prisma migrate reset`, `prisma db push`, `git reset --hard`, dan `git push --force`;
- mengubah keputusan produk yang sudah disepakati, termasuk scope di `docs/PRD.md`.

## Data dan berkas yang dijaga

- Jangan membuka, menampilkan, atau meng-commit `.env` dan `.env.local`. Nama variabelnya ada di `.env.example`.
- `DATABASE_URL` di `backend/.env` menunjuk ke database Team Lead. Pakai database terpisah untuk e2e test, koleksi Bruno, dan pembuatan migration; caranya ada di `backend/README.md` §5.
- Repository ini publik. Masukkan berkas ke commit satu per satu, jangan dengan `git add .` atau `git add -A`. Berkas yang belum dilacak Git dan bukan buatan Anda adalah milik Team Lead: jangan diubah, dihapus, atau di-commit.
- Jangan mengubah `backend/src/generated/`, migration yang sudah ada, dan salinan kerja di `.claude/worktrees/` (bila ada). Perubahan schema selalu berupa migration baru.

## Kode

- Tanpa komentar. Maksud kode disampaikan lewat nama yang jelas, fungsi kecil, dan tes. Saat mengubah sebuah berkas, hapus juga komentar yang tidak penting di dalamnya.
- Perubahan perilaku selalu disertai tes, yang ditulis lebih dulu dan dilihat gagal.
- Kode, nama branch, dan pesan commit berbahasa Inggris. Teks di aplikasi, nama tes, dokumen, issue, dan isi PR berbahasa Indonesia.
- Ikuti aturan yang sudah ada: frontend di `frontend/README.md` §6, keamanan backend di `backend/README.md` §7.

## Commit, branch, dan PR

- Pesan commit dan judul PR memakai Conventional Commits, mis. `feat(backend): filter books without a category`. Satu commit untuk satu hal. Arti setiap awalan ada di `docs/RIWAYAT-COMMIT.md`.
- Jangan menambahkan `Co-Authored-By`, `Signed-off-by`, atau keterangan lain bahwa AI ikut membuatnya, di commit maupun di PR.
- Setiap fitur dikerjakan di branch sendiri. Jangan membuat PR setiap kali satu fitur selesai: beberapa fitur digabung menjadi satu PR saat Team Lead memintanya.
- PR selalu ke `main`, karena CI hanya berjalan untuk PR ke `main`.
- Merge setelah CI lulus, dengan "Create a merge commit", bukan squash atau rebase.
- Di issue dan PR, sebut peran (Team Lead, frontend), bukan nama orang. Cocokkan setiap detail API dengan kode backend sebelum menuliskannya, dan sebutkan perubahan kontrak API dengan jelas karena frontend bergantung padanya.

## Dokumen

Dokumen diperbarui di branch yang sama dengan kodenya:

| Berkas | Diperbarui saat |
|---|---|
| `docs/IMPLEMENTATION-LOG.md` | Setiap pekerjaan selesai: entri baru, tabel branch, dan "Pekerjaan Tersisa" |
| `docs/API-CONTRACT.md` | Endpoint, field, atau pesan error berubah |
| `docs/PRD.md` | Kebutuhan produk berubah: naikkan versinya dan catat di riwayatnya |
| `docs/JOBDESK-PANJI.md` | Pekerjaan backend, database, atau integrasi berubah |
| `docs/RIWAYAT-COMMIT.md` | Sebuah PR sudah masuk `main`: jelaskan setiap commit-nya, lewat PR berikutnya |
| `README.md`, `backend/README.md`, `frontend/README.md` | Cara memasang, perintah, halaman, endpoint, atau jumlah tes berubah |

## Sebelum menyatakan selesai

Jalankan pemeriksaan untuk bagian yang Anda ubah, lalu laporkan hasil sebenarnya, termasuk yang gagal dan yang belum dijalankan.

| Folder | Perintah |
|---|---|
| `backend/` | `npm run lint`, `npx tsc --noEmit --incremental false -p tsconfig.json`, `npm run format:check`, `npm test`, `npm run build`, `npm run test:e2e` |
| `frontend/` | `npm run lint`, `npm test`, `npm run build` |

- CI tidak menjalankan koleksi Bruno. Jalankan sendiri bila API berubah (`backend/README.md` §5).
- Perubahan tampilan diperiksa di browser: layar lebar dan 375 px, tema terang dan gelap. Langkah uji manualnya ada di `frontend/README.md` §7.
