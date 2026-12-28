# Implementation Log
# Personal Library Management — Backend & Frontend

Dokumen ini mencatat riwayat implementasi backend dan frontend: apa yang sudah dibuat, apa yang sudah diverifikasi, dan apa yang belum. Entri disusun kronologis; status terkini dirangkum di bagian pertama.

**Repository:** https://github.com/DDDdonutss/LIBRARY_PERSONAL
**Terakhir diperbarui:** 2026-12-25

> Semua hash commit di dokumen ini merujuk ke riwayat repository `LIBRARY_PERSONAL`, yang ditulis ulang tanpa `docs/MASTER-PROMPT.md` (lihat entri "Remote GitHub dan Push", langkah 7).

## Legenda Status

Setiap pekerjaan dinilai pada empat tingkat yang **berbeda**:

| Kode | Arti | Bukti yang dibutuhkan |
|---|---|---|
| **[W] Written** | Kode/konfigurasi sudah ditulis | File ada di repository |
| **[C] Compiled** | Lolos kompilasi TypeScript / validasi tool | `tsc`, `prisma validate`, lint |
| **[T] API Tested** | Endpoint diuji dan hasilnya sesuai | Request Bruno/e2e + data di database |
| **[S] Security Reviewed** | Sudah direview dari sisi keamanan dan isu ditutup | Catatan review + perbaikan diverifikasi |

Simbol: ✅ selesai · ⚠️ selesai dengan catatan · ❌ belum · — tidak berlaku

---

## Ringkasan Status Terkini

### Progres Phase (MASTER-PROMPT §6)

| Phase | Status |
|---|---|
| 0 — Project Inspection | ✅ Completed |
| 1 — Repository Preparation | ✅ Completed (`API-CONTRACT.md`, `.env.example`, remote GitHub). `frontend/` tanggung jawab Frontend Developer |
| 2 — Backend Setup | ✅ Completed |
| 3 — Database Design | ✅ Completed (schema, migration, seed kategori) |
| 4 — Authentication | ✅ Completed (register, login, JWT strategy/guard, `/auth/me`, ganti nama, ganti password, hapus akun) |
| 5 — Book Management | ✅ Completed (CRUD, search, filter, pagination, ownership, statistik dashboard, ekspor dan impor CSV, tanggal baca, rating, catatan, dan data terbitan, filter tanpa kategori, pencarian buku yang sama, ubah dan hapus banyak buku sekaligus) |
| 6 — Category API | ✅ Completed — daftar 6 kategori final dan `GET /categories` wajib login (issue #11, PR #19) |
| 7 — API Testing | ✅ Completed (Bruno 202 request / 336 tes; e2e 163 tes; unit backend 299 tes; unit frontend 295 tes; backend dan frontend diperiksa otomatis di CI GitHub Actions) |
| 8 — Frontend Integration | ✅ Completed — issue #29–#34 selesai lewat PR #35–#40 (merged 2026-11-21); alur lengkap diuji end-to-end di browser — lihat entri 2026-11-21 |
| 9 — Finalization | ⏳ In Progress (PR #1–#53 di-merge, dan seluruh isinya ada di `main`; security review dan code review dijalankan, temuan review ditutup; ObserveModule dihapus (#18, issue #10 ditutup ulang 2026-11-17); kategori final (#19); audit kode menyeluruh 2026-11-17 → hardening #22 (PR #24), token user terhapus #15 (PR #25), dan rate limiting #14 (PR #26) merged; unit test dan CI #23 (PR #27) merged; deskripsi tugas frontend #12 dilengkapi 2026-11-17 lalu dipecah menjadi #29–#34 (2026-11-21); frontend selesai dan di-merge (PR #35–#40) beserta tes Bruno tambahan (PR #41), lalu #12 ditutup lewat PR #42; audit menyeluruh, perbaikan, clean code, serta urutan dan pencarian penulis merged 2026-12-19 (PR #45); ekspor dan impor CSV (PR #46) dan mode gelap (PR #47) merged 2026-12-20 ke branch base-nya, lalu masuk `main` lewat PR #48 (merged 2026-12-23); security review `main` 2026-12-23 menemukan satu open redirect (MEDIUM) di halaman Masuk, ditutup lewat PR #50 (merged 2026-12-23); tanggal baca dan cetak laporan (PRD v1.10) serta kelola akun (PRD v1.11) merged 2026-12-24 (PR #51), setelah security review tanpa temuan; paket alat pengembangan yang ditandai `npm audit` diperbarui 2026-12-25 (PR #52); rating, catatan, dan data terbitan (PRD v1.12), daftar yang lebih praktis dan peringatan buku ganda (PRD v1.13), serta ubah dan hapus banyak buku sekaligus (PRD v1.14) merged 2026-12-28 (PR #53); demo belum) |

### Endpoint

| Endpoint | W | C | T | S |
|---|---|---|---|---|
| `POST /api/v1/auth/register` | ✅ | ✅ | ✅ | ✅ |
| `POST /api/v1/auth/login` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/auth/me` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `PATCH /api/v1/auth/me` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `POST /api/v1/auth/change-password` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `POST /api/v1/auth/delete-account` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/categories` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `POST /api/v1/books` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/books` 🔒 (search, filter, urutan, pagination) | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/books/stats` 🔒 (statistik dashboard) | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/books/export` 🔒 (CSV) | ✅ | ✅ | ✅ | ✅ |
| `POST /api/v1/books/import` 🔒 (CSV) | ✅ | ✅ | ✅ | ✅ |
| `POST /api/v1/books/bulk-update` 🔒 | ✅ | ✅ | ✅ | ❌ |
| `POST /api/v1/books/bulk-delete` 🔒 | ✅ | ✅ | ✅ | ❌ |
| `GET /api/v1/books/:id` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `PATCH /api/v1/books/:id` 🔒 | ✅ | ✅ | ✅ | ✅ |
| `DELETE /api/v1/books/:id` 🔒 | ✅ | ✅ | ✅ | ✅ |

Kolom S berlaku sampai PR #51, termasuk tambahan PRD v1.10 (tanggal baca, filter tahun, jumlah per tahun, kolom tanggal CSV) dan v1.11 (penolakan token lama setelah password diganti) di endpoint lain. Tambahan PRD v1.12 (lima field baru, `sort=rating`, dan kolom CSV-nya) dan v1.13 (`categoryId=none`, filter `title` dan `author`), serta dua endpoint baru PRD v1.14, sudah diuji, tetapi belum melewati security review.

### Branch dan Pull Request

| Urutan | Branch | Commit teratas | PR | Merge commit di `main` | Status |
|---|---|---|---|---|---|
| 1 | `feature/backend-setup` | `bcba60c` | #1 | `51d8fb7` | ✅ Merged 2026-11-14 |
| 2 | `feature/backend-auth` | `ee83aa4` | #2 | `40c9d2d` | ✅ Merged 2026-11-14 |
| 3 | `feature/backend-categories` | `6f4fc22` | #3 | `8b8d2d5` | ✅ Merged 2026-11-14 |
| 4 | `feature/backend-books` | `22bd949` | #4 | `bcc5de5` | ✅ Merged 2026-11-14 |
| 5 | `docs/sync-project-docs` | `a4d798f` | #5 | `5737185` | ✅ Merged 2026-11-14 |
| 6 | `fix/register-name-trim` | `a6e9aed` | #6 | `9df7c4e` | ✅ Merged 2026-11-14 |
| 7 | `feature/backend-book-stats` | `703580e` | #7 | `ae82f1d` | ✅ Merged 2026-11-14 |
| 8 | `fix/book-stats-review` | `ef3a244` | #8 | `cd252f3` | ✅ Merged 2026-11-15 |
| 9 | `docs/record-pr-8` | `0ba57b0` | #17 | `224b784` | ✅ Merged 2026-11-15 |
| 10 | `chore/observe-module-decision` | `bfa7542` | #18 | `eabb131` | ✅ Merged 2026-11-15; menutup issue #10 |
| 11 | `chore/category-list` | `7b3b229` | #19 | `f57d87e` | ✅ Merged 2026-11-15 (setelah #18, bertumpuk di atas branch 10); menutup issue #11 |
| 12 | `docs/record-pr-18-19` | `ea55c95` | #20 | `b245340` | ✅ Merged 2026-11-15 |
| 13 | `docs/sync-docs-audit` | `4867b82` | #21 | `90a8888` | ✅ Merged 2026-11-15 — audit kesesuaian dokumen (entri "Audit Kesesuaian Dokumen dan Alur Kerja") |
| 14 | `fix/backend-hardening` | `a66df34` | #24 | `906edf5` | ✅ Merged 2026-11-17; menutup issue #22 dan #16 |
| 15 | `fix/jwt-deleted-user` | `8be53db` | #25 | `63ca322` | ✅ Merged 2026-11-17; menutup issue #15 (opsi a) dan memuat perbaikan review PR #24 |
| 16 | `feature/auth-rate-limit` | `dda51e8` | #26 | `278e95c` | ✅ Merged 2026-11-17; menutup issue #14 |
| 17 | `chore/tests-ci` | `353659f` | #27 | `08be376` | ✅ Merged 2026-11-17; menutup issue #23 |
| 18 | `docs/record-pr-27` | `6cf9d5a` | #28 | `addedeb` | ✅ Merged 2026-11-17 (dokumen saja) |
| 19 | `feature/frontend-setup` | `727be34` | #35 | `2ca49f9` | ✅ Merged 2026-11-21; menutup issue #29 |
| 20 | `feature/frontend-auth` | `cd92f47` | #36 | `c874245` | ✅ Merged 2026-11-21; menutup issue #30 |
| 21 | `feature/frontend-books` | `c886156` | #37 | `b0bd861` | ✅ Merged 2026-11-21; menutup issue #31 |
| 22 | `feature/frontend-book-detail` | `08c85d0` | #38 | `dd98ef5` | ✅ Merged 2026-11-21; menutup issue #32 |
| 23 | `feature/frontend-books-search` | `f9a90f1` | #39 | `663892f` | ✅ Merged 2026-11-21; menutup issue #33 |
| 24 | `feature/frontend-dashboard` | `b09e8b0` | #40 | `ede065b` | ✅ Merged 2026-11-21; menutup issue #34 |
| 25 | `test/bruno-frontend-contract` | `a1709f4` | #41 | `2559e7b` | ✅ Merged 2026-11-21; tes Bruno dan API Contract |
| 26 | `docs/record-frontend-prs` | `45f6da7` | #42 | `d28c4ce` | ✅ Merged 2026-11-21; menutup issue #12 (dokumen saja) |
| 27 | `docs/record-pr-42` | `832f571` | #43 | `592fb59` | ✅ Merged 2026-11-21 (dokumen saja) |
| 28 | `docs/commit-history` | `7c4c1b3` | #44 | `b9ef62d` | ✅ Merged 2026-11-21; panduan riwayat commit `docs/RIWAYAT-COMMIT.md` (dokumen saja) |
| 29 | `claude/perbaikan-peningkatan-2d23fa` | `5c24e6e` | #45 | `34ba3c6` | ✅ Merged 2026-12-19; audit, clean code, dan fitur urutan + pencarian penulis |
| 30 | `feature/book-csv` | `20b8f49` | #46 | — | ⚠️ Merged 2026-12-20 ke `claude/perbaikan-peningkatan-2d23fa` (`1f498e3`, tidak ada di `main`); ekspor dan impor CSV; masuk `main` lewat PR #48 |
| 31 | `feature/dark-mode` | `1fd9731` | #47 | `3c53969` | ⚠️ Merged 2026-12-20 ke `feature/book-csv`, lalu masuk `main` lewat PR #48; mode gelap |
| 32 | `feature/csv-and-themes` | `4ac809d` | #48 | `7b7cc68` | ✅ Merged 2026-12-23; membawa ekspor dan impor CSV (PR #46) serta mode gelap (PR #47) ke `main` |
| 33 | `docs/record-pr-48` | `223e3b0` | #49 | `6d01f7b` | ✅ Merged 2026-12-23 (dokumen saja) |
| 34 | `fix/login-open-redirect` | `e617741` | #50 | `236412e` | ✅ Merged 2026-12-23; menutup open redirect di halaman Masuk |
| 35 | `feature/reading-dates-and-print` | `24cad0c` | #51 | `a605005` | ✅ Merged 2026-12-24 lewat branch 37; tanggal baca dan cetak laporan (PRD v1.10) |
| 36 | `feature/account-management` | `b8909ea` | #51 | `a605005` | ✅ Merged 2026-12-24 lewat branch 37; kelola akun (PRD v1.11) |
| 37 | `feature/reading-dates-and-account` | `4495f38` | #51 | `a605005` | ✅ Merged 2026-12-24; satu PR untuk branch 35 dan 36 |
| 38 | `fix/npm-advisories` | `cafd92c` | #52 | `11dc49c` | ✅ Merged 2026-12-25; memperbarui paket alat pengembangan yang ditandai `npm audit`, dan membawa dua commit dokumen sesudah merge PR #51 |
| 39 | `feature/ratings-and-notes` | `23186f7` | #53 | `212bc64` | ✅ Merged 2026-12-28 lewat branch 42; rating, catatan, dan data terbitan (PRD v1.12) |
| 40 | `feature/practical-book-list` | `1e34245` | #53 | `212bc64` | ✅ Merged 2026-12-28 lewat branch 42; daftar lebih praktis dan peringatan buku ganda (PRD v1.13). Dibuat dari branch 39 |
| 41 | `feature/bulk-book-changes` | `3aa7d6c` | #53 | `212bc64` | ✅ Merged 2026-12-28 lewat branch 42; ubah dan hapus banyak buku sekaligus (PRD v1.14). Dibuat dari branch 40 |
| 42 | `feature/demo-ready` | `09d6973` | #53 | `212bc64` | ✅ Merged 2026-12-28; satu PR untuk branch 39–41. Dibuat untuk fitur "Siap demo" yang belum dikerjakan, sehingga isinya branch 41 ditambah catatan PR |
| 43 | `docs/agent-rules` | lihat PR | #54 | — | ⏳ Di-merge setelah CI lulus; aturan untuk agen AI dan catatan merge PR #53 (dokumen saja) |

Branch 1–5 dibuat bertumpuk (setiap branch dari branch sebelumnya) dan di-merge berurutan dengan **"Create a merge commit"** — bukan squash/rebase — sehingga setiap PR hanya menampilkan commit miliknya. Branch 6 dibuat dari `main` setelah merge PR 5; branch 7 dari branch 6; branch 8 dari `main` setelah merge PR 7. Mulai branch 10, branch untuk pekerjaan yang punya issue dibuat dengan `gh issue develop` sehingga tertaut ke issue tersebut. Branch 1–18 dihapus dari GitHub dan dari lokal pada 2026-11-21 setelah di-merge; commit-nya tetap ada di `main`, dan halaman setiap PR menyediakan tombol "Restore branch". Branch 19–24 adalah branch tertaut issue #29–#34: dibuat dari `main` `c7154b3`, lalu disamakan dengan `main` terbaru sebelum setiap tahap. Branch 19–27 dihapus setelah masing-masing di-merge. Branch 28 dan 30–37 juga sudah tidak ada, di GitHub maupun lokal (yang terakhir dihapus pada 2026-12-24); setiap ujungnya ada di `main`. Branch 29 dipertahankan karena ujungnya di GitHub, `1f498e3` (merge PR #46), tidak ada di `main`, walaupun isinya sudah masuk lewat PR #48.

---

## 2026-11-13 — Inisialisasi Proyek

**Pelaksana:** Panji
**Commit:** `0f942d6` (struktur proyek & dokumentasi), `ec4c453` (inisialisasi NestJS)

- Struktur monorepo dan dokumen `PRD.md`, `JOBDESK-PANJI.md`, `MASTER-PROMPT.md`.
- NestJS 12 (ESM, Vitest, oxlint) di `backend/`.

---

## 2026-11-13 — Setup Database, Prisma, dan Register

**Pelaksana:** Panji
**Commit:**
- `bcba60c` `chore(backend): set up Prisma database foundation` — branch `feature/backend-setup`
- `86d13d3` `feat(auth): implement user registration` — branch `feature/backend-auth` (dibuat dari `feature/backend-setup`)

Saat entri ini dibuat, kedua commit masih lokal; keduanya di-push ke GitHub pada entri "Remote GitHub dan Push".

### Dikerjakan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| Dependensi (Prisma 7.10.1, adapter-pg, @nestjs/jwt, passport-jwt, bcrypt, class-validator) | `backend/package.json` | ✅ | ✅ | — | — |
| Prisma config | `backend/prisma7.config.ts` | ✅ | ✅ | — | — |
| Prisma schema (User, Book, Category, enum `BookStatus`) | `backend/prisma/schema.prisma` | ✅ | ✅ | — | ✅ |
| Initial migration `20261113060551_init` | `backend/prisma/migrations/` | ✅ | ✅ | — | ✅ |
| PrismaService + PrismaModule (global) | `backend/src/prisma/` | ✅ | ✅ | ✅ ³ | ✅ |
| JwtModule | `backend/src/auth/auth.module.ts` | ✅ | ✅ | ✅ ² | ✅ ¹ |
| RegisterDto, LoginDto | `backend/src/auth/dto/` | ✅ | ✅ | ✅ ² | ✅ |
| Global ValidationPipe | `backend/src/main.ts` → kini `src/app.setup.ts` | ✅ | ✅ | ✅ ² | ✅ |
| `AuthService.register()` + `POST /api/v1/auth/register` | `backend/src/auth/` | ✅ | ✅ | ✅ ² | ✅ ¹ |
| `*.tsbuildinfo` dan Prisma client hasil generate di-ignore | `backend/.gitignore` | ✅ | — | — | — |

¹ Diperbarui setelah perbaikan isu #1–#5 (lihat entri "Stabilize & Verify Register").
² Status T diperbarui setelah uji Bruno lengkap (lihat entri "Register Testing" dan "Login & JWT").
³ Teruji tidak langsung oleh seluruh uji Bruno dan e2e yang membaca/menulis database.

### Verifikasi kondisi awal (sebelum stabilisasi)

- `tsc --noEmit -p tsconfig.build.json`: **lolos**.
- `npm run lint` (oxlint): **lolos**.
- `vitest run` (unit test bawaan): **1/1 lolos**.
- `prisma validate`: **schema valid**.
- `prisma migrate status`: **1 migration, database up to date** (`personal_library_db` @ localhost:5432).
- `.env` ter-ignore Git (dicek dengan `git check-ignore`).
- Isi database saat verifikasi: `User` 0, `Category` 0, `Book` 0 baris — register belum pernah teruji end-to-end (kemudian terverifikasi pada entri "Register Testing").

### Hasil Security Review

| # | Isu | Lokasi | Status |
|---|---|---|---|
| 1 | Password > 72 byte melempar 409 (`ConflictException`), seharusnya 400 | `auth.service.ts` | ✅ Closed — `6cfee46` |
| 2 | Race condition register: duplikat bersamaan menghasilkan error Prisma `P2002` → 500, seharusnya 409 | `auth.service.ts` | ✅ Closed — `6cfee46` (diuji runtime: 8 request bersamaan → 1× 201, 7× 409, 0 error 500) |
| 3 | `JWT_SECRET` tidak divalidasi saat startup; `expiresIn` hard-coded `'1d'`, belum memakai `JWT_EXPIRES_IN` | `auth.module.ts` | ✅ Closed — `43dfa87` |
| 4 | Base path `/api/v1` belum diterapkan (endpoint saat itu `/auth/register`) | `main.ts` | ✅ Closed — `43dfa87` |
| 5 | Port default 3000, dokumen menetapkan 3001; `PORT` tidak ada di `.env` | `main.ts`, `.env` | ✅ Closed — `43dfa87` (default 3001; `PORT` di `.env` opsional) |
| 6 | `.env.example` belum ada | `backend/` | ✅ Closed — `6461cbc` |
| 7 | Tidak ada script `prisma generate` — clone baru gagal build karena client hasil generate di-ignore | `package.json` | ✅ Closed — `6461cbc` (diuji: simulasi clone baru → `npm ci` → build berhasil) |
| 8 | ObserveModule (telemetri eksternal, fallback secret placeholder) | `app.module.ts` | ⏸️ Dipertahankan sementara (keputusan Team Lead). Dinonaktifkan saat test (`d3616be`). Server lokal aktif mengirim telemetri. Evaluasi saat finalisasi — dilacak di GitHub issue #10. **2026-11-15: tim memutuskan menghapus integrasi** — ✅ Closed, dihapus di PR #18 (`eabb131`); lihat entri "Penghapusan Integrasi NestJS Observe" |
| 9 | BOM (byte order mark) di 6 file dan line ending CRLF | `main.ts`, `src/auth/**` | ✅ Closed — BOM dihapus (`43dfa87`, `ed82f30`); CRLF dinormalisasi Git saat commit |

---

## 2026-11-13 — Stabilize & Verify Register

**Pelaksana:** Panji
**Branch:** `feature/backend-auth`
**Commit:**
- `6cfee46` `fix(auth): return correct status codes for registration errors`
- `43dfa87` `feat(backend): add /api/v1 prefix and validate JWT config at startup`
- `ed82f30` `style(backend): remove BOM and stray blank lines`

### Perubahan

| File | Perubahan |
|---|---|
| `src/auth/auth.service.ts` | Password > 72 byte → 400, dicek sebelum query database; error Prisma `P2002` saat `create` → 409 |
| `src/auth/auth.module.ts` | `JwtModule.registerAsync`: aplikasi gagal start bila `JWT_SECRET` kosong atau < 32 karakter; `expiresIn` dari `JWT_EXPIRES_IN` (default `1d`) |
| `src/main.ts` | Global prefix `api/v1`; default port 3001 (prefix kemudian dipindah ke `src/app.setup.ts`, `f1608b1`) |
| `src/app.module.ts`, `auth.controller.ts`, `dto/*.ts` | Hanya format (BOM, baris kosong, Prettier) — tanpa perubahan logika |

### Verifikasi

| Uji | Hasil |
|---|---|
| `tsc`, oxlint, vitest (1/1), Prettier check | ✅ Lolos |
| Start dengan `JWT_SECRET` kosong / pendek | ✅ Gagal start: `JWT_SECRET must be set and at least 32 characters long` |
| Start dengan `.env` normal | ✅ Route `POST /api/v1/auth/register`, port 3001 |
| `POST /auth/register` (path lama) | ✅ 404 |
| Email invalid / password < 8 | ✅ 400 |
| Field tambahan `userId` | ✅ 400 (`property userId should not exist`) |
| Password 40× `é` (40 karakter, 80 byte) | ✅ 400 |
| Tabel `User` setelah uji | ✅ Tetap 0 baris (semua uji ditolak sebelum menulis database) |

Register sukses (201), email duplikat (409), dan jalur `P2002` diverifikasi pada entri "Register Testing".

### Catatan

- Path di luar `/api/v1` mengembalikan 404 berupa HTML bawaan Express, bukan JSON. Tidak berdampak selama frontend memakai base URL `http://localhost:3001/api/v1`; dicatat di `docs/API-CONTRACT.md` §1.1.

---

## 2026-11-13 — `.env.example` dan Script Prisma Generate

**Pelaksana:** Panji
**Branch:** `feature/backend-auth`
**Commit:** `6461cbc` `chore(backend): add .env.example and prisma generate scripts`

| Pekerjaan | W | C | T | S |
|---|---|---|---|---|
| `backend/.env.example` (placeholder; `JWT_SECRET="CHANGE_ME"` sengaja < 32 karakter agar aplikasi menolak start) | ✅ | — | ✅ | ✅ |
| Script `postinstall` dan `prisma:generate` (`prisma generate`) | ✅ | ✅ | ✅ | — |

Verifikasi: simulasi clone baru (hanya file ter-track Git, tanpa `.env`/`node_modules`/`src/generated`) → `npm ci` otomatis men-generate client → `nest build` berhasil; start dengan `.env` hasil salinan `.env.example` ditolak karena `JWT_SECRET` placeholder.

---

## 2026-11-13 — Register Testing

**Pelaksana:** Panji
**Branch:** `feature/backend-auth`
**Commit:** `592385e` `test(api): add Bruno collection for registration`

Koleksi Bruno dibuat di `backend/bruno/` (environment `local`, base URL `http://localhost:3001/api/v1`). Email user uji dibuat unik per run (`usera.<timestamp>@example.com`), sehingga koleksi bisa dijalankan berulang.

| Uji | Hasil |
|---|---|
| Register sukses | ✅ 201, `user` tanpa `passwordHash`, `accessToken` ada |
| Email duplikat | ✅ 409 |
| Email duplikat beda huruf besar/kecil | ✅ 409 |
| Input invalid | ✅ 400, pesan untuk `name`, `email`, `password` |
| Password 80 byte | ✅ 400 |
| Field tidak dikenal (`userId`) | ✅ 400 |
| 8 request bersamaan dengan email sama (curl) | ✅ 1× 201, 7× 409, 0 error 500 di log server |
| `passwordHash` di database | ✅ Diawali `$2b$12$`, panjang 60 (bcrypt cost 12) |

**Catatan data:** uji ini membuat user nyata di database lokal (`usera.<timestamp>@example.com`, `race.<timestamp>@example.com`). Data tersebut sengaja dibiarkan; tidak ada data yang dihapus.

---

## 2026-11-13 — Login & JWT

**Pelaksana:** Panji
**Branch:** `feature/backend-auth`
**Commit:**
- `263f008` `feat(auth): add login, JWT guard and current user endpoint`
- `c20b748` `feat(backend): enable CORS for the frontend origin`
- `84b50c0` `test(api): add Bruno tests for login and current user`
- `ee83aa4` `docs: add API contract for auth and record auth progress`

### Dikerjakan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| `POST /api/v1/auth/login` (200; 401 generik untuk email/password salah) | `auth.service.ts`, `auth.controller.ts` | ✅ | ✅ | ✅ | ✅ |
| `JwtStrategy` (passport-jwt, Bearer token) | `strategies/jwt.strategy.ts` | ✅ | ✅ | ✅ | ✅ |
| `JwtAuthGuard` | `guards/jwt-auth.guard.ts` | ✅ | ✅ | ✅ | ✅ |
| Decorator `@CurrentUser()` | `decorators/current-user.decorator.ts` | ✅ | ✅ | ✅ | — |
| `GET /api/v1/auth/me` 🔒 | `auth.controller.ts` | ✅ | ✅ | ✅ | ✅ |
| Konfigurasi JWT bersama (`getJwtSecret`, `getJwtExpiresIn`) | `jwt.config.ts` | ✅ | ✅ | ✅ | ✅ |
| CORS (`CORS_ORIGIN`, default `http://localhost:3000`) | `main.ts` → kini `app.setup.ts`; `.env.example` | ✅ | ✅ | ✅ | ✅ |
| Draf awal `docs/API-CONTRACT.md` (konvensi umum + Auth) | `docs/` | ✅ | — | — | — |

### Verifikasi

- `tsc`, oxlint, vitest, Prettier: lolos.
- Bruno `01 Auth`: **15 request, 23/23 tes lolos** (register, login sukses/gagal/beda huruf/invalid, `/auth/me` sukses, tanpa token, token rusak, token bertanda tangan palsu).
- Uji manual tambahan (curl, token dibuat lokal dan tidak disimpan): token kedaluwarsa → 401; token valid untuk user yang tidak ada di database → 401.
- CORS: preflight dari `http://localhost:3000` → `Access-Control-Allow-Origin` dikirim; dari origin lain → tidak dikirim (diblokir browser).

### Keputusan Desain

- Register dan login mengembalikan bentuk yang sama: `{ message, user, accessToken }`.
- Login mengembalikan 200 (bukan 201 bawaan POST) karena tidak membuat resource.
- `JwtStrategy.validate()` tidak query database (stateless). `/auth/me` tetap memeriksa database dan mengembalikan 401 bila user sudah tidak ada.

### Risiko yang Diterima

- **Timing login:** email tidak terdaftar dijawab ±5 ms, password salah ±400 ms (bcrypt), sehingga keberadaan email bisa ditebak dari waktu respons. Tidak ditangani karena register sudah mengungkap hal yang sama lewat 409 (sesuai PRD: email unik).
- **Belum ada rate limiting** pada login/register. Di luar scope PRD.

---

## 2026-11-13 — Category API

**Pelaksana:** Panji
**Branch:** `feature/backend-categories` (dibuat dari `feature/backend-auth`)
**Commit:**
- `1005c7a` `chore(db): add global category seed`
- `2b629a1` `feat(categories): add global category endpoint`
- `3099a96` `test(api): add Bruno tests for categories`
- `6f4fc22` `docs: document category API and record progress`

### Dikerjakan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| Seed kategori global (idempotent, `upsert` by name) | `prisma/seed.ts`, `prisma7.config.ts` | ✅ | ✅ | ✅ | ✅ |
| Script `db:seed` dan `db:migrate` | `package.json` | ✅ | — | ✅ | — |
| Dependensi dev `tsx` (menjalankan `seed.ts`) | `package.json` | ✅ | — | ✅ | — |
| `GET /api/v1/categories` 🔒 | `src/categories/` | ✅ | ✅ | ✅ | ✅ |
| `CategoriesService.ensureExists()` (validasi `categoryId` untuk Books) | `categories.service.ts` | ✅ | ✅ | ✅ ⁴ | ✅ |

⁴ Diuji lewat endpoint Books (`categoryId` tidak ada → 400).

### Verifikasi

- `tsc` (termasuk `prisma/seed.ts`), oxlint, Prettier: lolos.
- `npm run db:seed` dijalankan **dua kali**: total tetap 6 kategori (tidak duplikat). Isi: Education, Fiction, History, Other, Science, Technology.
- Bruno (`01 Auth` + `02 Categories`): **19 request, 30/30 tes lolos** — list kategori, tanpa token → 401, user B mendapat daftar yang identik dengan user A.

### Keputusan Desain

- **Daftar kategori** memakai usulan PRD §4.3 karena belum ada kesepakatan lain. Mudah diganti di `prisma/seed.ts`. ⚠️ Perlu konfirmasi tim.
- **`GET /categories` dilindungi JWT.** Kategori hanya dibutuhkan pada form buku (setelah login). Bila frontend membutuhkannya sebelum login, guard cukup dihapus dari controller.
- `categoryId` yang tidak ada → **400** (`Kategori tidak ditemukan`), bukan 404, karena kesalahannya ada pada input buku.
- `tsx` dipilih sesuai dokumentasi Prisma 7. Node 26 tidak bisa menjalankan `seed.ts` langsung karena client hasil generate meng-import `./x.js` yang sebenarnya file `.ts`.
- Script `postinstall` milik `esbuild` (dependensi `tsx`) diblokir kebijakan `allowScripts` npm. Tidak ditambahkan ke allowlist karena `tsx` terbukti berfungsi tanpanya.

---

## 2026-11-13 — Book Management

**Pelaksana:** Panji
**Branch:** `feature/backend-books` (dibuat dari `feature/backend-categories`)
**Commit:**
- `6f0c7e0` `feat(books): add book CRUD with search, filters and pagination`
- `016a0c1` `test(api): add Bruno tests for books and data ownership`
- `2aab5b0` `docs: document books API and record book management progress`

### Dikerjakan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| `POST /api/v1/books` 🔒 | `src/books/` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/books` 🔒 + search judul, filter status/kategori, pagination | `books.service.ts`, `dto/query-books.dto.ts` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/books/:id` 🔒 | `books.controller.ts` | ✅ | ✅ | ✅ | ✅ |
| `PATCH /api/v1/books/:id` 🔒 | `books.service.ts`, `dto/update-book.dto.ts` | ✅ | ✅ | ✅ | ✅ |
| `DELETE /api/v1/books/:id` 🔒 | `books.service.ts` | ✅ | ✅ | ✅ | ✅ |
| Validasi `categoryId` (format UUID + harus ada) | `dto/*.ts`, `CategoriesService.ensureExists()` | ✅ | ✅ | ✅ | ✅ |
| Ownership di setiap query (`where: { id, userId }`) | `books.service.ts` | ✅ | ✅ | ✅ | ✅ |

### Verifikasi

- `tsc`, oxlint, Prettier: lolos.
- Bruno seluruh koleksi: **60 request, 91/91 tes lolos**, dijalankan **dua kali berturut-turut** (koleksi dapat diulang). Log server: 0 error.
  - `03 Books` (33 request): create minimal/lengkap, trim judul, validasi (judul kosong/spasi/>200, penulis >150, status salah, `categoryId` bukan UUID / tidak ada, `userId` di body), list default, pagination, halaman melebihi batas, search tidak peka huruf besar/kecil, filter status, filter kategori, filter gabungan, `limit` > 100, query invalid, detail, ID bukan UUID, 404, update sebagian, pasang/hapus kategori, `title: null` ditolak, body kosong ditolak, delete, detail setelah delete, delete ulang.
  - `04 Ownership` (8 request): user B tidak melihat buku user A di list maupun search; user B mendapat 404 saat membaca, mengubah, dan menghapus buku user A; buku user A tetap utuh; user A tidak melihat buku user B.

### Keputusan Desain

- **Ownership di query database:** `findFirst`/`update`/`delete` memakai `where: { id, userId }` (fitur `extendedWhereUnique` Prisma), sesuai MASTER-PROMPT §8. Buku user lain → **404**, bukan 403, agar keberadaannya tidak bocor.
- **`userId` tidak ada di response** dan ditolak bila dikirim di body (400).
- **Pagination:** default `page=1`, `limit=10`, maksimum `limit=100`. Response `{ data, meta: { page, limit, total, totalPages } }`. Data dan total diambil dalam satu `$transaction`.
- **Urutan:** terbaru dibuat lebih dulu (`createdAt desc`), dengan `id` sebagai pengurut kedua agar stabil antarhalaman.
- **Search:** judul, `contains` + `mode: 'insensitive'` (PostgreSQL `ILIKE`).
- **Update:** `title`/`author`/`status` boleh tidak dikirim tetapi tidak boleh `null` (memakai `@ValidateIf`, bukan `@IsOptional`, karena `@IsOptional` meloloskan `null` dan akan menyebabkan error 500 dari database). `categoryId: null` menghapus kategori. Body kosong → 400.
- **ID di path** divalidasi `ParseUUIDPipe` sehingga ID bukan UUID ditolak 400 sebelum mencapai database.
- **DELETE** mengembalikan `200 { message, id }` (bukan 204) agar konsisten dengan endpoint lain yang selalu mengembalikan JSON.

### Catatan Data Uji

Setiap run Bruno membuat 2 user baru (`usera.<timestamp>@example.com`, `userb.<timestamp>@example.com`) dan beberapa buku di database lokal. Data ini sengaja dibiarkan (tidak ada penghapusan otomatis).

---

## 2026-11-13 — README Backend

**Branch:** `feature/backend-books`
**Commit:** `29129ad` `docs(backend): replace scaffold README with setup and usage guide`, `92cbcdd` `docs: record backend README in implementation log`

README bawaan scaffold NestJS diganti dengan panduan: prasyarat, instalasi (env, database, migration, seed), daftar script, endpoint, cara menjalankan Bruno, struktur proyek, aturan keamanan. Langkah yang terdokumentasi diverifikasi: `npm run db:migrate` (tidak ada migration tertunda), `npm run db:seed`, dan aplikasi tetap start tanpa variabel `OBSERVE_*`.

---

## 2026-11-13 — Perbaikan E2E Test dan Penghapusan Endpoint Hello World

**Pelaksana:** Panji
**Branch:** `feature/backend-books`
**Commit:**
- `f1608b1` `refactor(backend): extract global app configuration into configureApp`
- `7aa750c` `refactor(backend): remove scaffold Hello World endpoint`
- `d3616be` `test(e2e): replace scaffold test with end-to-end API suite`
- `22bd949` `docs: document e2e tests and record hello world removal`

### Penyebab e2e lama gagal

1. Vitest tidak memuat `.env` → `JWT_SECRET` kosong → aplikasi menolak start.
2. Test membuat aplikasi tanpa konfigurasi `main.ts` (prefix `/api/v1`, ValidationPipe, CORS), sehingga yang diuji berbeda dengan yang berjalan.
3. Test masih mengharapkan `GET /` → "Hello World!".

### Perubahan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| `configureApp()`: prefix, CORS, ValidationPipe dalam satu fungsi, dipakai `main.ts` dan e2e | `src/app.setup.ts`, `src/main.ts` | ✅ | ✅ | ✅ | — |
| Hapus `AppController`, `AppService`, dan unit test-nya (`GET /api/v1` kini 404 JSON) | `src/app.*`, `src/app.module.ts` | ✅ | ✅ | ✅ | — |
| E2E suite baru: 26 test (auth, kategori, buku, ownership); membersihkan hanya user yang dibuatnya | `test/app.e2e-spec.ts` | ✅ | ✅ | ✅ | ✅ |
| `vitest.config.e2e.ts` memuat `.env` (`loadEnv` dari Vite), timeout 30 detik | `vitest.config.e2e.ts` | ✅ | ✅ | ✅ | — |
| `passWithNoTests` agar `npm test` tidak gagal saat belum ada unit test | `vitest.config.ts` | ✅ | ✅ | ✅ | — |
| ObserveModule `enabled: NODE_ENV !== 'test'` — tidak mengirim telemetri saat test | `src/app.module.ts` | ✅ | ✅ | ✅ | ✅ |

### Verifikasi

- `tsc` (seluruh proyek termasuk test), oxlint: lolos. `npm test`: exit 0 (belum ada unit test).
- `npm run test:e2e`: **26/26 lolos**, dijalankan dua kali; setelah run, 0 user `e2e.*` tersisa di database.
- Nilai `.env` hasil `loadEnv` Vite dibandingkan dengan pembacaan Node `--env-file`: keempat variabel identik.
- Server sungguhan setelah refactor: 9 route terdaftar (Hello World hilang), `GET /api/v1` → 404 JSON, Bruno **60 request, 91/91 lolos**, ObserveModule tetap aktif.

### Temuan terkait ObserveModule (isu #8)

- Pada server sungguhan, Observe **terhubung** dan mengirim telemetri ke `observe.nestjs.com` (log: "collector accepted this app's first batch") — kredensial di `.env` valid.
- Pada e2e (tanpa `ObserveInstrument`), collector menolak dengan 401. Penyebab pastinya tidak diketahui; diatasi dengan menonaktifkan Observe saat test, yang memang dianjurkan dokumentasi paket. ObserveModule tetap dipertahankan sesuai keputusan Team Lead.

---

## 2026-11-13 — Uji Ulang Bruno `01 Auth`

Dijalankan ulang terhadap build `22bd949` atas permintaan Team Lead: **15 request, 23/23 tes lolos**, 0 error di log server. Tidak ada perubahan status.

---

## 2026-11-13 — Remote GitHub dan Push

**Repository aktif:** https://github.com/DDDdonutss/LIBRARY_PERSONAL (lihat langkah 7)

### Kronologi

1. Repository pertama (`Personal-Library-Management-Docs`) ternyata berisi commit "Initial commit" dari template GitHub (README dan `.gitignore` untuk bahasa Ada) dengan riwayat yang tidak terhubung. Team Lead memilih membuat ulang repository kosong (opsi C) daripada merge atau force-push.
2. Sebelum push ke repository baru, ditemukan bekas perintah *quick setup* GitHub yang dijalankan di dalam `backend/`:
   - baris `# Personal_Library` ditambahkan ke `backend/README.md` dalam encoding UTF-16 (file menjadi biner bagi Git);
   - repository Git bersarang `backend/.git` dengan satu commit README yang sudah ter-push ke repository lain (`DDDdonutss/Personal_Library`). Tidak ada `.env` atau secret di commit tersebut.
3. Dengan persetujuan Team Lead: `backend/.git` dihapus dan `backend/README.md` dipulihkan ke versi ter-commit. Repo utama tetap utuh (dicek lewat reflog), `backend/` kembali menjadi folder biasa tanpa embedded repo.
4. Audit sebelum push: tidak ada `.env` di commit mana pun; kredensial di riwayat hanya placeholder; 0 attribution AI di pesan commit dan dokumen.
5. Push (`git push -u`) ke `DDDdonutss/PERSONAL_LIBRARY01`: `main`, `feature/backend-setup`, `feature/backend-auth`, `feature/backend-categories`, `feature/backend-books`. Hash di remote sama dengan lokal.
6. Atas permintaan Team Lead, proyek dipindahkan ke repository kosong baru `DDDdonutss/PENYIMPAN_BUKU` (opsi C, prosedur sama: repository dicek kosong, tidak ada repo bersarang, encoding dokumen UTF-8). Remote `origin` diarahkan ke repository baru, lalu semua branch di-push, termasuk `docs/sync-project-docs`. URL di dokumen diperbarui ke repository baru.
7. Atas permintaan Team Lead, proyek dipindahkan lagi ke repository kosong baru `DDDdonutss/LIBRARY_PERSONAL` (opsi C), **tanpa `docs/MASTER-PROMPT.md`**:
   - Karena file tersebut sudah ada sejak commit pertama, file dihapus dari **seluruh riwayat** (bukan hanya di commit baru) dengan `git filter-branch --index-filter` pada keenam branch. Akibatnya semua hash commit berubah; author, committer, tanggal, dan pesan commit tetap sama (diverifikasi untuk 30 commit). Hash di dokumen ini sudah diperbarui ke riwayat baru.
   - Verifikasi: di setiap branch, satu-satunya perbedaan isi dengan riwayat lama adalah hilangnya `docs/MASTER-PROMPT.md`; riwayat baru tidak memuat file itu di commit mana pun.
   - File tetap ada di komputer lokal sebagai dokumen internal dan ditambahkan ke `.gitignore`.
   - Cadangan lengkap riwayat lama dibuat (git bundle) sebelum penulisan ulang.
   - Setelah repository baru terverifikasi, penghapusan `PENYIMPAN_BUKU` dan `PERSONAL_LIBRARY01` dicoba lewat integrasi GitHub tetapi ditolak (`403 Resource not accessible by integration`); penghapusan dilakukan manual oleh Team Lead melalui Settings → Danger Zone. Kedua repository masih memuat riwayat lama yang berisi `docs/MASTER-PROMPT.md`.

### Catatan

- `gh` CLI tidak terpasang; Pull Request dibuat Team Lead melalui web GitHub.
- Repository `DDDdonutss/Personal_Library`, `PENYIMPAN_BUKU`, dan `PERSONAL_LIBRARY01` tidak dipakai dan perlu dihapus manual.

---

## 2026-11-13 — Sinkronisasi Dokumen

**Branch:** `docs/sync-project-docs` (dibuat dari `feature/backend-books`)

Seluruh dokumen kecuali `MASTER-PROMPT.md` disesuaikan dengan hasil implementasi:

| Dokumen | Perubahan |
|---|---|
| `docs/PRD.md` | v1.1: status implementasi, keputusan yang sudah diambil (kategori, batas validasi, pagination, search), Definition of Done diperbarui, riwayat revisi |
| `docs/JOBDESK-PANJI.md` | v1.1: endpoint dengan base path, struktur backend aktual, environment variable aktual, status phase, checklist pengujian dan DoD dicentang sesuai bukti |
| `docs/API-CONTRACT.md` | Catatan pengujian (Bruno + e2e), perilaku 404 di `/api/v1`, riwayat perubahan |
| `docs/IMPLEMENTATION-LOG.md` | Disusun ulang: ringkasan status di awal, status usang diperbarui, entri push dan sinkronisasi dokumen |
| `README.md` (root) | Status proyek, struktur, quick start, daftar dokumen, alur kontribusi |
| `backend/README.md` | Langkah clone repository dan catatan perintah untuk Windows |

### Perbedaan antardokumen yang diselesaikan

| # | Perbedaan semula | Penyelesaian |
|---|---|---|
| 1 | Base path: PRD/MASTER memakai `/api/v1`, JOBDESK menulis path tanpa prefix | JOBDESK memakai path lengkap; API Contract menetapkan base URL |
| 2 | Port 3001 hanya disebut di JOBDESK | Diterapkan sebagai default; tercatat di PRD, API Contract, README |
| 3 | Urutan phase JOBDESK (1–8) berbeda dengan MASTER (0–9); Category dikerjakan sebelum Books | JOBDESK mencantumkan pemetaan ke phase MASTER dan urutan aktual |
| 4 | Lokasi `.env.example`: MASTER di root, JOBDESK di `backend/` | Per aplikasi (`backend/.env.example`); dicatat di JOBDESK |
| 5 | `API-CONTRACT.md` diwajibkan tetapi belum ada | Dibuat dan lengkap untuk scope PRD |
| 6 | Batas password maksimal dan email tidak terdokumentasi | Ditambahkan ke PRD §8.2 dan API Contract |
| 7 | Bentuk response dan format error tidak didefinisikan | Didefinisikan di API Contract §1.5 dan per endpoint |
| 8 | Batas pagination dan perilaku search belum ditentukan | Default 10, maks. 100; search judul, tidak peka huruf besar/kecil, cocok sebagian — PRD §8.2 |
| 9 | Daftar kategori "perlu disepakati" | Daftar usulan PRD dipakai di seed; ⚠️ konfirmasi tim masih dibutuhkan |
| 10 | Dashboard: workshop meminta, tim mengecualikan | Tetap dikecualikan; ⚠️ konfirmasi mentor masih dibutuhkan |
| 11 | `backend/AGENTS.md` (scaffold) menyarankan `@nestjs/authentication`, JOBDESK meminta JWT Strategy + Guard | Mengikuti JOBDESK/MASTER (passport-jwt). `AGENTS.md` adalah file scaffold untuk agen AI dan tidak diubah |
| 12 | Default status `WANT_TO_READ`, Cascade (hapus user → buku terhapus), SetNull (hapus kategori → `categoryId` null) tidak terdokumentasi | Dicatat di PRD §6 dan JOBDESK §4 |
| 13 | README root "Preparation phase", README backend boilerplate | Keduanya diperbarui |

---

## 2026-11-14 — Merge PR #1–#5 dan Verifikasi `main`

**Pelaksana:** Panji

Kelima PR dibuat dan di-merge berurutan oleh Team Lead melalui web GitHub dengan **"Create a merge commit"** (integrasi GitHub di sesi kerja mendapat `403` saat mencoba membuat PR, sehingga dilakukan manual). Nomor PR dan merge commit tercatat di tabel "Branch dan Pull Request".

### Verifikasi di `main` (`5737185`)

| Uji | Hasil |
|---|---|
| Isi tree `main` vs `docs/sync-project-docs` | ✅ Identik (`git diff` kosong) |
| `npm run build` | ✅ Berhasil |
| `npm run test:e2e` | ✅ 26/26 |
| Bruno seluruh koleksi (server dari `main`) | ✅ 60 request, 91/91 tes |

---

## 2026-11-14 — Perbaikan Validasi Nama Register

**Pelaksana:** Panji
**Branch:** `fix/register-name-trim` (dibuat dari `main`)
**Commit:** `2d8c0a8` `fix(auth): reject whitespace-only names at registration`

Menutup bug yang tercatat di "Pekerjaan Tersisa": register dengan `name` berisi spasi saja lolos validasi dan tersimpan sebagai string kosong.

### Systematic debugging

| Langkah | Hasil |
|---|---|
| Reproduksi di server lokal | `name: "   "` → **201**, tersimpan `""` (bug). `name: "  Panji  "` → 201, tersimpan `"Panji"` (service sudah trim). Kontrol: `title: "   "` pada `POST /books` → **400** (benar) |
| Akar masalah | `RegisterDto.name` hanya memakai `@IsNotEmpty()`; class-validator menilai `"   "` sebagai tidak kosong. `.trim()` di `AuthService` berjalan **setelah** validasi, sehingga yang tersimpan string kosong. DTO buku tidak terkena karena memakai `@Transform(trimString)` yang berjalan sebelum validasi |
| Perbaikan | `trimString` dipindah ke `src/common/transforms/trim-string.ts` (modul bersama, agar `auth` tidak mengimpor dari `books`), lalu dipasang pada `RegisterDto.name`. Import di `create-book.dto.ts`, `update-book.dto.ts`, `query-books.dto.ts` diarahkan ke modul baru. `.trim()` di service dihapus karena DTO sudah menjamin nilai bersih |

### Test-driven development

1. **Merah:** dua test e2e ditulis dulu — `name` spasi saja → 400, dan `name` berspasi di awal/akhir → 201 dengan `name` ter-trim. Run: **1 gagal** (`expected 400, got 201`), 27 lolos.
2. **Hijau:** setelah perbaikan DTO, `tsc` menemukan import `trimString` yang terlewat di `query-books.dto.ts` (Vitest tidak melakukan typecheck, sehingga `search` sempat menghasilkan 500). Setelah import diperbaiki: e2e **28/28**.
3. Test spasi dibuat tetap membersihkan user bila suatu saat request itu lolos lagi (regresi tidak meninggalkan data uji).

### Verifikasi

- `tsc`, oxlint, Prettier (file yang diubah): lolos.
- e2e: **28/28**.
- Bruno `01 Auth` + 2 request baru (`16 Register - whitespace name`, `17 Register - name trimmed`): **17 request, 27/27 tes**.
- Server live: `name: "   "` → `400 {"message":["name should not be empty"]}`.

### Catatan data

Reproduksi membuat 4 user `repro.*@example.com` dan run merah e2e meninggalkan 1 user `e2e.ws.*@example.com` (nama kosong) di database lokal. Data dibiarkan sesuai kebijakan data uji sebelumnya; dapat dihapus manual bila diinginkan.

### Dokumen yang disesuaikan

`API-CONTRACT.md` §2.1 dan riwayat; `PRD.md` v1.2 §8.2; `JOBDESK-PANJI.md` v1.2 (struktur `common/`, alur Git, jumlah tes); `backend/README.md` (jumlah tes, struktur).

---

## 2026-11-14 — Endpoint Statistik Dashboard (`GET /books/stats`)

**Pelaksana:** Panji
**Branch:** `feature/backend-book-stats` (dibuat dari `fix/register-name-trim`)
**Commit:** `ed34f55` `feat(books): add collection statistics endpoint for the dashboard`

### Konteks

Mentor mengonfirmasi bahwa dashboard sederhana (dokumen workshop hal. 7) diminta, sehingga pengecualian di PRD §10 dicabut. Pembagian kerja: backend menyediakan data ringkasan lewat satu endpoint; tampilan dashboard dikerjakan frontend. Endpoint khusus dibutuhkan karena `GET /books` dibatasi 100 buku per halaman — menghitung di frontend berarti mengambil semua halaman.

### Test-driven development

1. **Merah:** tiga test e2e ditulis lebih dulu — ringkasan user A (2 buku: satu `WANT_TO_READ` berkategori Science, satu `COMPLETED` tanpa kategori), ringkasan user B (0 buku), dan tanpa token → 401. Run: **2 gagal** (`expected 200, got 400` — path `stats` tertangkap `GET /books/:id` dan ditolak `ParseUUIDPipe`), 29 lolos.
2. **Hijau:** `BooksService.getStats()` dan `@Get('stats')` yang dideklarasikan **sebelum** `@Get(':id')`. e2e **31/31**.

### Dikerjakan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| `GET /api/v1/books/stats` 🔒 | `books.controller.ts` | ✅ | ✅ | ✅ | ✅ |
| `BooksService.getStats()` — dua `groupBy` (per `status`, per `categoryId`) dalam satu `$transaction`; nama kategori diambil sekali dengan `findMany` | `books.service.ts` | ✅ | ✅ | ✅ | ✅ |
| Folder Bruno `05 Stats` (8 request, 15 tes) — mandiri: register user sendiri, buat 3 buku, cek angka pasti; plus user tanpa buku dan tanpa token | `bruno/05 Stats/` | ✅ | — | ✅ | — |
| 3 test e2e (ringkasan, isolasi antar user, 401) | `test/app.e2e-spec.ts` | ✅ | ✅ | ✅ | — |

### Verifikasi

- `tsc`, oxlint, Prettier: lolos.
- e2e: **31/31**.
- Bruno seluruh koleksi terhadap server lokal: **70 request, 110/110 tes**, dijalankan **dua kali** (koleksi tetap dapat diulang).
- Server live: route `Mapped {/api/v1/books/stats, GET}` terdaftar; user baru → `{"total":0,"byStatus":{"WANT_TO_READ":0,"READING":0,"COMPLETED":0},"byCategory":[]}`; `GET /books/bukan-uuid` tetap 400 (urutan route tidak mengganggu validasi ID).
- `server.log`: tidak ada error runtime. Satu compile error sesaat dari watch mode (`TS2459`, 22:20) saat file DTO diedit bertahap pada perbaikan nama; hilang setelah import diperbaiki (22:21).

### Keputusan Desain

- **Bentuk response** `{ total, byStatus, byCategory }`. `byStatus` selalu memuat ketiga status (0 bila kosong) agar frontend tidak perlu menangani key yang hilang. `byCategory` hanya memuat kategori yang punya buku; buku tanpa kategori diwakili entri `categoryId: null`, sehingga jumlah `count` selalu sama dengan `total` (cocok untuk pie chart).
- **Urutan `byCategory`:** `count` terbesar dulu, lalu nama A–Z, tanpa kategori paling akhir — deterministik untuk test dan tampilan.
- **Dihitung di database** (`GROUP BY`), bukan `findMany` lalu dihitung di Node: biaya tetap kecil berapa pun jumlah buku.
- **Ownership:** `where: { userId }` pada kedua `groupBy`. User B dengan 0 buku mendapat semua nol meski user A punya buku (diuji e2e dan Bruno).
- **Route `stats` sebelum `:id`.** Express mencocokkan route sesuai urutan pendaftaran; tanpa ini `stats` ditolak 400 sebagai UUID tidak valid (inilah penyebab test merah).

### Catatan data

Setiap run Bruno kini membuat 2 user tambahan (`stats.*`, `statsempty.*@example.com`) dan 3 buku di database lokal. Dibiarkan, sesuai kebijakan data uji sebelumnya.

### Dokumen yang disesuaikan

`API-CONTRACT.md` §4.8 (baru), §4.9, riwayat, status v1.2; `PRD.md` v1.2 §4.4 FR-14, §9, §10 dan workshop note, §11, §12; `JOBDESK-PANJI.md` BE-10, §2D, §7, §11, alur Git; `README.md` root dan `backend/README.md`.

---

## 2026-11-14 — Merge PR #6–#7, Security Review, dan Code Review di `main`

**Pelaksana:** Panji

### Merge

PR #6 (`fix/register-name-trim`) dan PR #7 (`feature/backend-book-stats`) di-merge berurutan oleh Team Lead melalui web GitHub dengan "Create a merge commit" → `main` = `ae82f1d`. Isi tree `main` identik dengan `feature/backend-book-stats`.

### Verifikasi di `main` (`ae82f1d`)

| Uji | Hasil |
|---|---|
| `npm run build` | ✅ Berhasil |
| `npm run test:e2e` | ✅ 31/31 |
| Bruno seluruh koleksi | ✅ 70 request, 110/110 tes |

### Security review (`/security-review`)

Cakupan: seluruh kode backend sejak scaffold (`ec4c453..main`), dengan perhatian khusus pada PR #6 dan #7. **Hasil: tidak ada temuan HIGH/MEDIUM** dengan keyakinan > 80%.

| Area | Kesimpulan |
|---|---|
| `GET /books/stats` | Dilindungi JWT; `groupBy` dibatasi `userId` dari token; tanpa input dari client; nama kategori adalah data global |
| `trimString` / `RegisterDto` | Fungsi murni, berjalan sebelum validator; penghapusan `.trim()` di service aman (`transform: true`) |
| Ownership buku (IDOR) | Semua query memakai `{ id, userId }`; buku user lain → 404 |
| Mass assignment | `whitelist` + `forbidNonWhitelisted`; `userId` hanya dari JWT |
| Injection | Hanya query builder Prisma (tanpa raw SQL); input divalidasi (enum, UUID, panjang) |
| JWT | Secret ≥ 32 karakter divalidasi saat start, HS256, ada expiry, hanya header Bearer |
| Password / data exposure | bcrypt cost 12 + batas 72 byte; pesan login generik; `passwordHash` tidak pernah dikirim |
| CORS | Origin eksplisit, tanpa wildcard dan tanpa credentials |

Catatan di bawah ambang (tidak dilaporkan sebagai kerentanan): token tetap berlaku sampai kedaluwarsa walau user dihapus (belum ada fitur hapus user; `/auth/me` sudah menolak user yang tidak ada); telemetri ObserveModule belum diverifikasi apakah merekam isi request (terkait keputusan isu #8).

### Code review (`/review`)

Cakupan: merge terakhir (PR #7, `GET /books/stats`). 8 temuan, semuanya ditindaklanjuti di entri berikutnya:

| # | Temuan | Tindak lanjut |
|---|---|---|
| 1 | Dua `groupBy` terpisah di READ COMMITTED bisa berbeda snapshot → `total` ≠ jumlah `byCategory` (melanggar API Contract §4.8) | Diperbaiki |
| 2 | Kategori terhapus di antara query → entri `categoryId` terisi dengan `name: null` | Diperbaiki |
| 3 | Comparator memakai `name === null` dan tidak antisimetris bila keduanya `null` | Diperbaiki |
| 4 | Folder Bruno `05 Stats` diklaim mandiri tetapi memakai `categoryScienceId` dari folder `02` | Diperbaiki |
| 5 | `localeCompare` tanpa locale; tie-break nama tidak teruji | Diperbaiki |
| 6 | Tiga round trip database, bisa dua | Diperbaiki (ikut #1) |
| 7 | `BooksService` mengakses `prisma.category` langsung, bukan lewat `CategoriesService` | Diperbaiki |
| 8 | Test e2e statistik bergantung pada buku dari test lain | Diperbaiki |

---

## 2026-11-14 — Perbaikan Hasil Code Review Endpoint Statistik

**Pelaksana:** Panji
**Branch:** `fix/book-stats-review` (dibuat dari `main` `ae82f1d`)
**Commit:** `8de7ff3` `fix(books): make collection statistics consistent and self-contained`

Bentuk response `GET /books/stats` **tidak berubah**; frontend tidak terdampak.

### Test-driven development

1. **Merah:** unit test pertama proyek, `src/books/books.service.spec.ts` (5 tes, Prisma dan `CategoriesService` tiruan): satu `groupBy` per `(status, categoryId)` yang dibatasi `userId`; total/byStatus/byCategory dari baris yang sama dan jumlahnya sama dengan `total`; kategori terhapus digabung ke "tanpa kategori"; urutan saat `count` sama (Fiction sebelum History walau History lebih dulu, tanpa kategori terakhir); user tanpa buku tidak memicu pencarian nama kategori. Run: **5/5 gagal** (`this.prisma.$transaction is not a function` — implementasi lama memakai dua `groupBy` dalam `$transaction`).
2. **Hijau:** implementasi baru, unit **5/5**.

### Perubahan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| Satu `groupBy({ by: ['status', 'categoryId'] })` — semua angka dari satu snapshot; `$transaction` tidak diperlukan; 2 query (bukan 3) | `books.service.ts` | ✅ | ✅ | ✅ | ✅ |
| Kategori yang tidak ditemukan (terhapus setelah `GROUP BY`) digabung ke entri `null`; tipe `CategoryStat` dijadikan union sehingga `categoryId`/`name` selalu sama-sama terisi atau `null` | `books.service.ts` | ✅ | ✅ | ✅ | — |
| Comparator berbasis `categoryId === null`, antisimetris; nama dibandingkan `Intl.Collator('en')` | `books.service.ts` | ✅ | ✅ | ✅ | — |
| `CategoriesService.findByIds()`; `BooksService` tidak lagi mengakses `prisma.category` langsung | `categories.service.ts`, `books.service.ts` | ✅ | ✅ | ✅ | — |
| Test e2e Stats mandiri: user dan 5 buku sendiri, termasuk tie-break nama | `test/app.e2e-spec.ts` | ✅ | ✅ | ✅ | — |
| Bruno `05 Stats` mandiri: request baru `02 Categories - lookup ids` (variabel `stats*Id` sendiri), buku History dan Fiction untuk tie-break, tes jumlah = `total`. 11 request / 20 tes | `bruno/05 Stats/` | ✅ | — | ✅ | — |
| Komentar `vitest.config.ts` dan baris `npm test` di README (kini ada unit test) | `vitest.config.ts`, `backend/README.md` | ✅ | — | — | — |

### Verifikasi

- `tsc`, oxlint, Prettier (file yang diubah): lolos.
- Unit test (`npm test`): **5/5**.
- e2e: **31/31**; tes Stats saja (`vitest -t Stats`): **2 lolos, 29 dilewati** — tidak lagi bergantung pada test lain (temuan #8).
- Bruno folder `05 Stats` **saja**: **11 request, 20/20** (temuan #4). Seluruh koleksi: **73 request, 115/115**.
- `server.log`: satu `ERR_MODULE_NOT_FOUND` pukul 23:26 — terjadi karena `npm run build` (yang mengosongkan `dist/`) dijalankan untuk verifikasi `main` saat dev server watch mode masih hidup; server pulih sendiri 23:26:06 dan sehat sejak itu. Bukan bug kode.

### Dokumen yang disesuaikan

`API-CONTRACT.md` §4.8 (konsistensi, pasangan `categoryId`/`name`, aturan urutan, kategori terhapus) dan riwayat; `JOBDESK-PANJI.md` v1.3; `backend/README.md`.

---

## 2026-11-15 — Merge PR #8 dan Verifikasi `main`

**Pelaksana:** Panji

PR #8 (`fix/book-stats-review`) di-merge oleh Team Lead melalui web GitHub dengan "Create a merge commit" → `main` = `cd252f3`. Isi tree `main` identik dengan `fix/book-stats-review`.

| Uji di `main` (`cd252f3`) | Hasil |
|---|---|
| `tsc --noEmit -p tsconfig.build.json` | ✅ Lolos ¹ |
| oxlint | ✅ Lolos |
| Unit test (`npm test`) | ✅ 5/5 |
| `npm run test:e2e` | ✅ 31/31 |
| Bruno seluruh koleksi | ✅ 73 request, 115/115 tes |
| `server.log` setelah perubahan | ✅ Tidak ada error runtime |

¹ Dipakai sebagai pengganti `npm run build` karena dev server (watch mode) sedang berjalan; `nest build` mengosongkan `dist/` dan sempat menghentikan dev server pada verifikasi sebelumnya.

### GitHub Issues

Pembuatan issue lewat integrasi GitHub ditolak (`403 Resource not accessible by integration`), sama seperti pembuatan PR dan penghapusan repository. Atas persetujuan Team Lead, **GitHub CLI (`gh` 2.104.0)** dipasang lewat winget dan login sebagai `DDDdonutss`; issue dan PR kini dapat dibuat dari terminal.

Delapan issue untuk pekerjaan yang masih terbuka dibuat 2026-11-15:

| Issue | Judul | Label | Assignee | Branch terhubung |
|---|---|---|---|---|
| #9 | Hapus repository lama yang tidak dipakai | documentation | DDDdonutss | — (tindakan di Settings GitHub, tanpa kode) |
| #10 | Putuskan nasib ObserveModule (telemetri NestJS Observe) | question | DDDdonutss | `chore/observe-module-decision` |
| #11 | Konfirmasi daftar kategori final dan akses `GET /categories` | question | DDDdonutss | `chore/category-list` |
| #12 | Frontend: integrasi Next.js dengan backend API | enhancement | — (menunggu akun GitHub X) | `feature/frontend-integration` |
| #13 | Persiapan demo aplikasi | documentation | — | `docs/demo-preparation` |
| #14 | Opsional: rate limiting untuk login dan register | enhancement | — | `feature/auth-rate-limit` |
| #15 | Opsional: tolak token milik user yang sudah dihapus di semua endpoint | enhancement | — | `fix/jwt-deleted-user` |
| #16 | Rapikan format Prettier di `backend/src/prisma` | — | — | `chore/format-prisma` |

Branch dibuat dengan `gh issue develop` dari `main` (`cd252f3`), sehingga muncul di bagian **Development** pada setiap issue. Sebelum mulai bekerja di salah satu branch, ambil perubahan terbaru dari `main` (`git merge main`).

Nomor issue dan PR berbagi urutan di GitHub (PR #1–#8, issue #9–#16). Pekerjaan yang sudah selesai tidak dibuatkan issue mundur; jejaknya ada di PR #1–#8 dan dokumen ini. Mulai sekarang, PR yang menyelesaikan issue mencantumkan `Closes #<nomor>`.

> Catatan penomoran: "isu #1–#9" pada tabel *Hasil Security Review* (entri 2026-11-13) adalah nomor temuan internal dokumen ini, **bukan** nomor GitHub. Contoh: temuan ObserveModule = isu keamanan #8 = GitHub issue #10.

PR #17 (`docs/record-pr-8`) di-merge 2026-11-15 → `main` = `224b784`.

---

## 2026-11-15 — Penghapusan Integrasi NestJS Observe (Issue #10)

**Pelaksana:** Panji
**Branch:** `chore/observe-module-decision` (terhubung ke issue #10; disinkronkan fast-forward dengan `origin/main` `224b784` sebelum diubah)
**Commit:** `chore(backend): remove nestjs observe integration`
**Status issue #10:** PR dibuka dengan `Closes #10`; issue tertutup otomatis **setelah** PR di-review dan di-merge Team Lead.

### Keputusan tim

Integrasi NestJS Observe **dihapus**. Alasan:
- Monitoring eksternal bukan kebutuhan inti proyek saat ini.
- Mengurangi dependensi dan konfigurasi eksternal.
- Menghindari pengiriman telemetri ke layanan eksternal yang tidak diperlukan (sebelumnya server lokal aktif mengirim data ke `observe.nestjs.com`, dan belum diverifikasi apakah isi request ikut terekam — catatan security review).

Yang **tidak** dihapus: Logger bawaan NestJS, exception handling bawaan, `configureApp()` (prefix, CORS, ValidationPipe), port, dan modul aplikasi lain.

### File yang diubah

| File | Perubahan |
|---|---|
| `backend/src/app.module.ts` | Hapus import `createObserveModule`, deklarasi `ObserveModule`/`ObserveInstrument`, dan `ObserveModule.forRoot(...)` (termasuk fallback `'YOUR_APP_KEY'`/`'YOUR_APP_SECRET'`). Tetap: `PrismaModule`, `AuthModule`, `CategoriesModule`, `BooksModule` |
| `backend/src/main.ts` | Hapus import `ObserveInstrument` dan opsi `instrument`. Bootstrap, `configureApp(app)`, dan port tetap |
| `backend/package.json`, `backend/package-lock.json` | `npm uninstall @nestjs/observe`. Lockfile: hanya blok `@nestjs/observe` yang hilang; tidak ada versi paket lain yang berubah. Tiga paket `@jridgewell/*` yang sebelumnya ikut terpasang di produksi lewat Observe kini ditandai `"dev": true` (reklasifikasi otomatis npm) |
| `backend/.env.example` | Hapus dokumentasi `OBSERVE_APP_KEY` dan `OBSERVE_APP_SECRET` |
| `backend/.gitignore` | Komentar "NestJS Observe key pair" di atas aturan `.env` diganti "Environment variables (berisi secret)". **Aturan `.env` tetap** |
| `backend/AGENTS.md` | Hapus bagian "Production data: NestJS Observe" (menginstruksikan agen AI memakai data Observe yang kini tidak ada). Bagian lain tidak diubah |
| `backend/README.md` | Hapus catatan telemetri saat test dan bagian §8 "Observability (Opsional)"; aturan keamanan §7 kini menyatakan tidak ada telemetri eksternal |
| `docs/JOBDESK-PANJI.md` | v1.4: baris `OBSERVE_*` di §9 diganti catatan penghapusan |

Dependensi yang dihapus: **`@nestjs/observe`** (terpasang 0.3.26, deklarasi `^0.3.0`).

Pemeriksaan seluruh repository (`ObserveModule`, `ObserveInstrument`, `createObserveModule`, `@nestjs/observe`, `OBSERVE_APP_KEY`, `OBSERVE_APP_SECRET`): tidak ada referensi tersisa pada kode, konfigurasi, test, lockfile, `node_modules`, maupun hasil build `dist/`. Yang tersisa hanya catatan historis di dokumen ini (sengaja tidak diubah) dan catatan penghapusan di JOBDESK §9.

### Pengujian

| Uji | Perintah | Hasil |
|---|---|---|
| Build | `npm run build` ¹ | ✅ exit 0; `dist/` tidak memuat kata "observe" |
| Lint | `npm run lint` (oxlint) | ✅ exit 0 |
| Prettier | file `.ts` yang diubah | ✅ |
| Unit test | `npm test` | ✅ 5/5 |
| E2E | `npm run test:e2e` | ✅ 31/31 |
| Startup tanpa `OBSERVE_*` | `node --env-file=.env` + launcher yang membuang semua `OBSERVE_*` dari environment sebelum memuat `dist/main.js` ² | ✅ 2 variabel dibuang, 0 tersisa; `Nest application successfully started`; 10 route; `ObserveModule` tidak ada di daftar modul; log NestJS Logger tetap muncul |
| Bruno seluruh koleksi | terhadap server di atas | ✅ 73 request, 115/115 tes; `server.log` tanpa error runtime |
| Koneksi keluar proses backend | `Get-NetTCPConnection` | ✅ Hanya PostgreSQL lokal (`::1:5432`); tidak ada koneksi ke layanan telemetri |

¹ Proyek memakai npm (`package-lock.json`), bukan pnpm; perintah `pnpm …` pada spesifikasi tugas dijalankan dengan padanan `npm run …`.
² `.env` asli tidak dibuka, dicetak, maupun diubah; launcher hanya mencetak **jumlah** variabel `OBSERVE_*`. Dev server (watch mode) dihentikan sebelum `npm uninstall` agar tidak crash saat paket dicabut.

### Risiko / tindak lanjut

- `.env` lokal Team Lead masih berisi `OBSERVE_APP_KEY`/`OBSERVE_APP_SECRET`. Nilainya kini tidak dipakai aplikasi; baris tersebut dapat dihapus manual, dan key pair dapat dicabut di dashboard NestJS Observe.
- Data telemetri yang sudah terkirim sebelumnya tetap tersimpan di layanan Observe sesuai kebijakan retensinya.

PR: **#18** (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/18), commit `bfa7542`.

---

## 2026-11-15 — Finalisasi Kategori dan Akses `GET /categories` (Issue #11)

**Pelaksana:** Panji
**Branch:** `chore/category-list` (terhubung ke issue #11)
**Status issue #11:** PR dibuka dengan `Closes #11`; issue tertutup otomatis setelah PR di-review dan di-merge Team Lead.

### Keputusan tim

| Hal | Keputusan | Alasan |
|---|---|---|
| Daftar kategori | **Final**: Fiction, Science, Technology, History, Education, Other (6 kategori, sama dengan seed sejak 2026-11-13). Tidak ada kategori kustom, fitur kelola kategori, atau perubahan schema | Cukup untuk scope proyek saat ini |
| `GET /api/v1/categories` | **Tetap wajib login (JWT)**; guard di `CategoriesController` tidak dilepas | Kategori hanya dibutuhkan di form buku setelah login; tidak ada kebutuhan mengambil kategori sebelum login; kebijakan autentikasi tetap konsisten |

### Sinkronisasi branch

Branch dibuat dari `main` lama (`cd252f3`), lalu di-fast-forward ke `origin/main` (`224b784`) dan ke `chore/observe-module-decision` (`bfa7542`). Penumpukan ini dipilih karena (1) kedua issue mengubah baris yang sama di dokumen ini dan JOBDESK, sehingga branch terpisah pasti konflik, dan (2) `node_modules` sudah tanpa `@nestjs/observe`, sedangkan kode `main` lama masih membutuhkannya. Tidak ada riwayat yang ditulis ulang. Konsekuensi: **PR #18 harus di-merge lebih dulu**; setelah itu PR issue #11 hanya menampilkan commit miliknya.

### Verifikasi dan perubahan

| Pekerjaan | File | Hasil |
|---|---|---|
| Verifikasi seed berisi tepat 6 kategori final | `backend/prisma/seed.ts` | ✅ Sesuai; komentar "daftar usulan" diganti keterangan daftar final + pengingat bahwa perubahan daftar adalah perubahan kontrak. Daftar tidak diubah |
| Verifikasi guard JWT | `backend/src/categories/categories.controller.ts` | ✅ `@UseGuards(JwtAuthGuard)` tetap; komentar merujuk keputusan issue #11 |
| Seed dijalankan ulang (`npm run db:seed`) | — | ✅ "6 kategori diproses, total 6 kategori di database" (idempotent) |
| e2e: daftar **tepat** 6 kategori final, urut A–Z, hanya `id`/`name`; token rusak → 401 | `backend/test/app.e2e-spec.ts` | ✅ 2 tes baru, mengunci keputusan |
| Bruno: tes `include.members` diganti pemeriksaan daftar persis | `bruno/02 Categories/01 Categories - list.bru` | ✅ |
| PRD v1.3 §4.3 dan §9 | `docs/PRD.md` | Daftar final + akses wajib login. Sekaligus memperbaiki salah tempat dari v1.2: paragraf daftar kategori sempat tersisip di bawah judul §4.4 (Dashboard Statistics) dan dikembalikan ke §4.3 |
| API Contract §3 | `docs/API-CONTRACT.md` | Daftar final, akses wajib login, riwayat perubahan, jumlah tes |
| JOBDESK v1.5 §5, §10, §11 | `docs/JOBDESK-PANJI.md` | Keputusan final, jumlah tes |

Endpoint, bentuk response, dan schema database **tidak berubah**; frontend tidak terdampak.

### Pengujian (di atas branch yang sudah memuat penghapusan Observe)

| Uji | Hasil |
|---|---|
| `npm run build` | ✅ exit 0 |
| `tsc --noEmit` (termasuk test dan seed) | ✅ |
| `npm run lint` | ✅ exit 0 |
| Prettier (file yang diubah) | ✅ |
| `npm test` (unit) | ✅ 5/5 |
| `npm run test:e2e` | ✅ 33/33 (31 + 2 baru) |
| Bruno seluruh koleksi (dev server dari branch ini) | ✅ 73 request, 115/115 tes |
| Bruno `01 Auth` + `02 Categories` | ✅ 21 request, 34/34 tes |
| `server.log` | ✅ Tidak ada error runtime |

PR: **#19** (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/19), commit `7b3b229`.

---

## 2026-11-15 — Merge PR #18–#19 dan Verifikasi `main`

**Pelaksana:** Panji

PR #18 lalu PR #19 di-merge berurutan oleh Team Lead dengan "Create a merge commit" → `main` = `f57d87e` (merge #18 = `eabb131`). Isi tree `main` identik dengan `chore/category-list`. Issue #10 dan #11 tertutup otomatis (`COMPLETED`, masing-masing oleh PR #18 dan #19).

### Verifikasi di `main` (`f57d87e`)

Dev server dihentikan dulu agar `npm run build` tidak menghentikannya, lalu dijalankan ulang dengan `npm run start:dev` (memakai `.env` apa adanya).

| Uji | Hasil |
|---|---|
| `npm ci` (instal bersih dari lockfile) | ✅ 466 paket, tanpa `@nestjs/observe` |
| `npm run build` | ✅ exit 0 |
| `npm run lint` | ✅ exit 0 |
| `npm test` (unit) | ✅ 5/5 |
| `npm run test:e2e` | ✅ 33/33 |
| Startup | ✅ 7 modul (`AppModule`, `PrismaModule`, `PassportModule`, `JwtModule`, `CategoriesModule`, `AuthModule`, `BooksModule`), 10 route, tidak ada log Observe/collector/telemetri |
| Koneksi jaringan proses backend | ✅ Hanya `::1` (localhost): PostgreSQL `5432` dan klien Bruno; tidak ada koneksi ke luar komputer |
| Bruno seluruh koleksi | ✅ 73 request, 115/115 tes |

### Perbandingan sebelum (`224b784`) dan sesudah (`f57d87e`)

| Aspek | Sebelum | Sesudah |
|---|---|---|
| Telemetri eksternal | Server lokal mengirim trace/log/metrik ke `observe.nestjs.com` (tercatat 2026-11-13: "collector accepted this app's first batch") | Tidak ada; hanya koneksi localhost |
| Dependensi `package.json` | 17 | 16 (`@nestjs/observe` dihapus) |
| Paket produksi di lockfile | 291 | 287 (`@nestjs/observe` + 3 paket `@jridgewell/*` kini hanya dev) |
| Variabel di `.env.example` | 7 (termasuk `OBSERVE_APP_KEY`/`OBSERVE_APP_SECRET`) | 5 |
| `app.module.ts` | 26 baris, `ObserveModule.forRoot(...)` dengan fallback secret placeholder dan pengecualian `NODE_ENV=test` | 11 baris, hanya 4 modul aplikasi |
| Daftar kategori | 6 kategori berstatus "usulan, perlu konfirmasi tim" | 6 kategori yang sama, berstatus **final** (issue #11) |
| `GET /categories` | Wajib login (keputusan implementasi, "dapat dibuka bila perlu") | Wajib login (keputusan tim, final) — perilaku sama |
| Test e2e | 31 | 33 (daftar kategori persis; token rusak → 401) |
| Bruno | 73 request / 115 tes | 73 request / 115 tes (tes kategori kini memeriksa daftar persis) |
| Endpoint dan bentuk response API | — | **Tidak berubah**; frontend tidak terdampak |

---

## 2026-11-15 — Audit Kesesuaian Dokumen dan Alur Kerja

**Pelaksana:** Panji
**Branch:** `docs/sync-docs-audit`

Atas permintaan Team Lead, seluruh dokumen di `docs/` (PRD, JOBDESK, API Contract, Implementation Log, dan `MASTER-PROMPT.md` lokal) dicocokkan dengan kode, test, riwayat Git, dan alur kerja yang disepakati.

### Pemeriksaan otomatis

| Pemeriksaan | Hasil |
|---|---|
| Endpoint di kode vs API Contract | ✅ 10 route di controller = 10 endpoint terdokumentasi |
| Attribution AI di seluruh riwayat `main` | ✅ 0 |
| `.env` atau `MASTER-PROMPT.md` pernah ter-commit | ✅ Tidak pernah (`MASTER-PROMPT.md` di-ignore lewat `.gitignore`) |
| Commit langsung ke `main` (bukan merge PR) sejak inisialisasi | ✅ Tidak ada; semua lewat PR #1–#20 dan di-merge Team Lead |
| Jumlah test di semua dokumen | ✅ Konsisten: Bruno 73/115, e2e 33, unit 5 |
| Issue #9 (repository lama) | ✅ Ketiga repository sudah tidak ada (`gh repo list`); issue ditutup dengan komentar bukti |
| Dashboard NestJS Observe | ✅ Team Lead melaporkan project tidak memiliki API key ("This project has applications but no API keys"), sehingga tidak ada yang dapat mengirim telemetri |

### Dokumen usang yang diperbaiki di branch ini

| Dokumen | Sebelum | Sesudah |
|---|---|---|
| `JOBDESK-PANJI.md` header | `Version: 1.1` padahal riwayat revisi sudah sampai 1.5 | `Version: 1.5`; tanggal status §10 → 2026-11-15 |
| `API-CONTRACT.md` | "Lengkap untuk scope PRD v1.2"; status 201 hanya menyebut register | PRD v1.3; 201 untuk register dan tambah buku |
| `README.md` root | "scope PRD v1.2" | "scope PRD v1.3" |
| `PRD.md` | §2 tidak menyebut unit test; §12 "Status per 2026-11-13" | Unit test disebut; tanggal 2026-11-15 (dicatat di revisi 1.3) |
| `IMPLEMENTATION-LOG.md` | Issue #9 masih ⏳; PR #20 belum tercatat | Diperbarui (tabel branch dan Pekerjaan Tersisa) |

### Konflik yang membutuhkan keputusan Team Lead

| # | Konflik | Dampak | Rekomendasi |
|---|---|---|---|
| 1 | `MASTER-PROMPT.md` §2.2 butir 5 "Dashboard is excluded" vs PRD v1.2+ FR-14 (statistik dashboard **masuk scope** atas permintaan mentor, disetujui Team Lead 2026-11-14) | MASTER-PROMPT menyatakan keputusan §2.2 "authoritative"; pembaca baru bisa mengira `GET /books/stats` melanggar scope | Perbarui butir 5 menjadi "Dashboard sederhana (statistik) masuk scope sejak PRD v1.2". `MASTER-PROMPT.md` sengaja tidak diubah tanpa izin (instruksi Team Lead) |

Konflik lain antara MASTER-PROMPT dan dokumen repository sudah diselesaikan sebelumnya dan tercatat di entri "Sinkronisasi Dokumen" (lokasi `.env.example`, penomoran phase, base path).

### Penyimpangan alur kerja yang dicatat

| # | Penyimpangan | Keterangan |
|---|---|---|
| 1 | `/review` dan `/security-review` tidak dijalankan **sebelum** merge PR #18 dan #19, padahal alur yang disepakati (2026-11-15) meminta review sebelum merge | Risiko rendah (penghapusan dependensi dan perubahan komentar/test/dokumen), tetapi tetap tidak sesuai alur. Dapat dijalankan susulan pada `main` |
| 2 | PR #19 bertumpuk di atas branch #10, bukan langsung dari `main` (MASTER-PROMPT §9 butir 1) | Disengaja dan tercatat: kedua issue mengubah baris dokumen yang sama; urutan merge dipatuhi |
| 3 | Format respons 7 bagian (MASTER-PROMPT §12) dan rekomendasi **satu** langkah berikutnya (§13) tidak selalu diikuti; laporan cenderung berbentuk tabel dan daftar beberapa langkah | Catatan untuk sesi berikutnya |

---

## 2026-11-17 — Audit Kode Menyeluruh dan Hardening Backend (Issue #22, #16)

**Pelaksana:** Panji
**Branch:** `fix/backend-hardening` (terhubung ke issue #22, dibuat dengan `gh issue develop` dari `main` `90a8888`)
**Commit:**
- `ff3422c` `style(prisma): format prisma module and service with Prettier`
- `48bf887` `fix(backend): harden JWT expiry, pagination, search, and Prisma errors`

**PR:** #24 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/24) — `Closes #22`, `Closes #16`; menunggu review dan merge Team Lead.

### Audit kode pada `main` (`90a8888`)

Pemeriksaan read-only seluruh repository atas permintaan Team Lead. Sekaligus menjadi review susulan yang tercatat sebagai penyimpangan alur kerja #1 pada entri sebelumnya.

| Metode | Hasil |
|---|---|
| `/code-review` (level high, seluruh `backend/` karena tidak ada diff) | 10 temuan, semuanya diverifikasi manual |
| `/security-review` (diterapkan ke seluruh codebase; sub-agent identifikasi) | 0 vulnerability HIGH/MEDIUM dengan confidence ≥ 0,7. Kepemilikan data (IDOR), validasi input, JWT (hanya algoritma HS256/384/512, `alg: none` ditolak), bcrypt, dan kebocoran `passwordHash`/`userId` diperiksa per endpoint |
| `/posthog:review-hog-authoring` | Dilewati — proyek tidak memakai PostHog |
| Pemeriksaan non-destruktif | `tsc`, oxlint, unit test lolos; Prettier gagal di 2 file `src/prisma` (#16); kompilasi query Prisma offline membuktikan `%`/`_` tidak di-escape dan `skip` 1e21 → `PrismaClientValidationError` |

Ringkasan temuan: 0 CRITICAL/HIGH, 2 MEDIUM, 7 LOW, 6 INFO.

| Temuan | Severity | Tindak lanjut |
|---|---|---|
| `JWT_EXPIRES_IN` angka tanpa satuan dibaca sebagai milidetik; format salah baru gagal saat register/login | MEDIUM | ✅ PR #24 |
| Tidak ada rate limiting login/register | MEDIUM | #14 (branch `feature/auth-rate-limit` disinkronkan ke `90a8888`) |
| `page` sangat besar → 500 | LOW | ✅ PR #24 |
| Token milik user terhapus diterima di endpoint selain `/auth/me`; API Contract §1.3 menyatakan 401 | LOW | §1.3 diperbaiki agar sesuai implementasi; keputusan akhir di #15 |
| Error Prisma tidak dipetakan terpusat (P2003 → 500) | LOW | ✅ PR #24 |
| Wildcard `%`/`_` pada search | LOW | ✅ PR #24 |
| Email berspasi ditolak; `trim()` di service tidak pernah tercapai | LOW | ✅ PR #24 |
| Enumerasi email (409 register, timing login) | LOW | Sudah tercatat sebagai **risiko yang diterima** sejak 2026-11-13 (entri "Stabilize & Verify Register"). Komentar di #15 meminta keputusan ulang; risiko ini tetap diterima kecuali tim memutuskan lain |
| Unit test sempit, tidak ada CI | LOW | #23 |
| Shutdown hooks, helmet, index, duplikasi `seed.ts`, format Prettier, desain JWT | INFO | Format Prettier ✅ PR #24 (#16); sisanya ditunda (opsional di #22) |

Tindakan GitHub: issue #22 (hardening) dan #23 (unit test dan CI) dibuat; komentar tindak lanjut di #10 (penghapusan Observe bersih) dan #15 (temuan audit dan keputusan yang dibutuhkan); `feature/auth-rate-limit` di-fast-forward dari `cd252f3` ke `90a8888`.

### Test-driven development

1. **Merah:** test ditulis lebih dulu. Unit: 19 gagal (`getJwtExpiresIn` mengembalikan string, mis. `'1d'`) dan `prisma-exception.filter.spec.ts` belum bisa dimuat. E2E: 6 gagal dari 40 — `page=1e20` → 500, `page=9007199254740992` → 200, `search=%` mengembalikan keempat judul, P2003 → 500, email berspasi → 400, `exp - iat` ≠ `JWT_EXPIRES_IN` dalam detik.
2. **Hijau:** unit 28/28, e2e 40/40.

### Perubahan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| `getJwtExpiresIn()` mengembalikan detik; angka saja = detik, atau angka + `s`/`m`/`h`/`d`; format lain → gagal start | `src/auth/jwt.config.ts`, `jwt.config.spec.ts`, `.env.example` | ✅ | ✅ | ✅ | ✅ |
| Batas atas `page` = `Number.MAX_SAFE_INTEGER` (offset maks. ±9 × 10^17, di bawah batas int64) | `src/books/dto/query-books.dto.ts` | ✅ | ✅ | ✅ | — |
| `PrismaExceptionFilter` global: P2002→409, P2003→400, P2025→404, kode lain tetap 500 | `src/prisma/prisma-exception.filter.ts` (+ spec), `src/app.setup.ts` | ✅ | ✅ | ✅ | ✅ |
| Email di-trim sebelum validasi; `normalizeEmail()` cukup menyamakan huruf | `src/auth/dto/register.dto.ts`, `login.dto.ts`, `auth.service.ts` | ✅ | ✅ | ✅ | — |
| Escape `\`, `%`, `_` pada search judul | `src/books/books.service.ts` | ✅ | ✅ | ✅ | — |
| Format Prettier (#16) | `src/prisma/prisma.module.ts`, `prisma.service.ts` | ✅ | ✅ | — | — |
| E2E: 7 tes baru (masa berlaku token, email berspasi, batas `page` ×3, search literal, P2003) | `test/app.e2e-spec.ts` | ✅ | ✅ | ✅ | — |
| Bruno folder mandiri `06 Hardening`: 9 request / 14 tes, user sendiri | `bruno/06 Hardening/` | ✅ | — | ✅ | — |

### Verifikasi

| Uji | Hasil |
|---|---|
| `tsc --noEmit` (`tsconfig.json` dan `tsconfig.build.json`) | ✅ exit 0 |
| `npm run lint` (oxlint) | ✅ exit 0 |
| Prettier (`src`, `test`, `prisma`) | ✅ semua file sesuai |
| Unit test (`npm test`) | ✅ 28/28 |
| `npm run test:e2e` | ✅ 40/40 |
| `npm run build` | ✅ exit 0 |
| Startup `JWT_EXPIRES_IN=1w` | ✅ gagal start (exit 1), pesan menyebut `JWT_EXPIRES_IN` |
| Startup `JWT_EXPIRES_IN=60` | ✅ aplikasi start |
| Bruno seluruh koleksi terhadap `dist/main.js` dengan `JWT_EXPIRES_IN=300` (dengan kode lama = 0,3 detik) | ✅ 82 request, 129/129 tes |
| Log server selama Bruno | ✅ 0 error |

### Keputusan desain

- **`JWT_EXPIRES_IN` dikirim ke jsonwebtoken sebagai angka detik**, bukan string, agar `"60"` tidak bermakna milidetik. Format dibatasi pada yang didokumentasikan (`s`, `m`, `h`, `d`); nilai seperti `"1w"`, `"1y"`, atau `"1.5h"` yang dulu diterima `ms` kini menolak start. Tidak ada dependensi baru.
- **Filter global sebagai jaring pengaman**, bukan pengganti penanganan di service: pesan domain (`"Email sudah terdaftar"`, `"Buku tidak ditemukan"`, `"Kategori tidak ditemukan"`) tetap didahulukan. P2003 dipetakan ke 400 umum (`"Data terkait tidak ditemukan"`) karena meta error tidak dipakai untuk membedakan foreign key mana yang gagal.
- **Token milik user terhapus** kini menghasilkan 400 (bukan 500) pada `POST /books`. Status akhirnya (401 atau tetap) diputuskan di #15; e2e menandai hal ini.
- **Batas `page`** memakai `Number.MAX_SAFE_INTEGER`, sehingga semua nilai yang realistis tetap mengikuti kontrak "page melebihi `totalPages` → 200 dengan `data: []`".

### Catatan data

E2E membuat user uji sendiri dan menghapusnya di akhir (termasuk user yang dihapus di tengah test). Bruno membuat user dan buku uji baru di database lokal pada setiap run, sesuai catatan di `backend/README.md`.

### Dokumen yang disesuaikan

`API-CONTRACT.md` (§1.3, §1.5, §2.1, §2.2, §4.4, §4.9, riwayat, jumlah tes); `PRD.md` v1.4 (§8.2); `JOBDESK-PANJI.md` v1.6 (§8, §9, §11, §13); `README.md` (versi PRD); `backend/README.md` (env, script, jumlah tes, struktur, keamanan); `backend/.env.example`.

---

## 2026-11-17 — Merge PR #24, Review Ulang, dan Token Milik User Terhapus (Issue #15)

**Pelaksana:** Panji
**Branch:** `fix/jwt-deleted-user` (terhubung ke issue #15; di-fast-forward dari `cd252f3` ke `main` `906edf5` sebelum diubah)
**Commit:** `411c998` `fix(auth): reject tokens of deleted users and apply PR #24 review fixes`
**PR:** #25 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/25) — `Closes #15`; menunggu review dan merge Team Lead.

### Merge PR #24 dan verifikasi `main`

PR #24 di-merge Team Lead 2026-11-17 dengan "Create a merge commit" → `main` = `906edf5`; issue #22 dan #16 tertutup otomatis. Isi tree `main` identik dengan `a66df34` (commit teratas branch).

| Uji di `main` (`906edf5`) | Hasil |
|---|---|
| `tsc --noEmit -p tsconfig.build.json` | ✅ exit 0 |
| oxlint | ✅ exit 0 |
| Prettier (`src`, `test`, `prisma`) | ✅ |
| Unit test | ✅ 28/28 |
| `npm run test:e2e` | ✅ 40/40 |
| `npm run build` | ✅ exit 0 |
| Bruno | Tidak diulang: tree identik dengan commit yang lolos 82 request / 129 tes |

### Review ulang PR #24 (setelah merge)

Review dijalankan setelah merge, bukan sebelumnya (penyimpangan alur yang sama dengan PR #18/#19; dicatat agar tidak terulang).

- `/security-review` pada `90a8888..906edf5`: **0 vulnerability**. Diperiksa: filter error tidak membocorkan detail internal, 404 buku milik user lain tidak berubah (P2025 tetap ditangani service), escape LIKE benar dan nilai tetap diparameterisasi, trim email tidak membuat akun ganda, scoping `userId` tidak berubah.
- `/code-review` pada diff yang sama: 7 temuan, semuanya diverifikasi manual.

| # | Temuan | Keputusan |
|---|---|---|
| 1 | Error Prisma yang dipetakan filter tidak tercatat di log (`BaseExceptionFilter` hanya mencatat error non-HTTP) | ✅ Valid (dibuktikan di kode Nest) — diperbaiki di PR #25 |
| 2 | Offset pada `page` maksimum bukan bilangan bulat aman (meleset 56 dari nilai tepat) | ✅ Valid — diperbaiki di PR #25 |
| 3 | `normalizeEmail()` tidak lagi men-trim, bergantung pada DTO | ✅ Valid sebagai pengaman tambahan (saat ini satu-satunya pemanggil lewat `ValidationPipe`) — diperbaiki di PR #25 |
| 4 | Token user terhapus → 400 (bukan 401), frontend tidak logout | ✅ Diselesaikan oleh issue #15 opsi (a) di PR #25 |
| 5 | Format `JWT_EXPIRES_IN` seperti `1w` kini menolak start | Disengaja dan terdokumentasi; `.env` lokal tidak memakai variabel ini. Tidak diubah |
| 6 | Penanganan error Prisma ada di service dan filter | Desain: service memberi pesan domain, filter jaring pengaman (API Contract §1.5). Tidak diubah |
| 7 | Request Bruno `06 Hardening` bergantung urutan | Pola sama dengan `05 Stats`; folder dijalankan utuh. Tidak diubah |

### Keputusan tim

Issue #15: **opsi (a)** — `JwtStrategy.validate()` memeriksa keberadaan user, sehingga token milik user yang sudah dihapus ditolak 401 di semua endpoint. Sesuai PRD §7 *Logout Rule* ("token … tetap berlaku sampai kedaluwarsa **atau ditolak berdasarkan kebijakan autentikasi backend**"); PRD tidak perlu diubah. Menggantikan keputusan desain 2026-11-13 ("`JwtStrategy.validate()` tidak query database").

### Test-driven development

1. **Merah:** unit 6 gagal — `validate()` tidak memanggil database dan tidak melempar 401 (×2), filter tidak memanggil `warn`, email tidak di-trim di service (×2), `(MAX_PAGE - 1) × 100` bukan bilangan bulat aman. E2E 7 gagal dari 48 — token user terhapus: `GET /categories`, `GET /books`, `GET /books/stats` → 200; `GET`/`PATCH`/`DELETE /books/:id` → 404; `POST /books` → 400.
2. **Hijau:** unit 41/41, e2e 48/48.

### Perubahan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| `validate()` mencari user (`select: id, email`); tidak ada → `UnauthorizedException`; `request.user` dari database | `src/auth/strategies/jwt.strategy.ts` (+ spec) | ✅ | ✅ | ✅ | ✅ |
| Filter mencatat `warn` satu baris: kode, status, pesan Prisma | `src/prisma/prisma-exception.filter.ts` (+ spec) | ✅ | ✅ | ✅ | ✅ |
| `MAX_PAGE = floor(MAX_SAFE_INTEGER / 100)` = 90071992547409 | `src/books/dto/query-books.dto.ts` (+ spec) | ✅ | ✅ | ✅ | — |
| Trim dikembalikan di `normalizeEmail()` | `src/auth/auth.service.ts` (+ spec) | ✅ | ✅ | ✅ | — |
| E2E: 401 di 8 endpoint untuk token user terhapus; race kategori (P2003 → 400 lewat filter global, memakai spy pada `ensureExists`) menggantikan tes 400 untuk user terhapus | `test/app.e2e-spec.ts` | ✅ | ✅ | ✅ | — |
| Bruno `06 Hardening` 08/09: nilai batas `page` baru | `bruno/06 Hardening/` | ✅ | — | ✅ | — |

### Verifikasi

| Uji | Hasil |
|---|---|
| `tsc --noEmit` (`tsconfig.json` dan `tsconfig.build.json`) | ✅ exit 0 |
| `npm run lint` | ✅ exit 0 |
| Prettier | ✅ |
| Unit test | ✅ 41/41 |
| `npm run test:e2e` | ✅ 48/48 |
| `npm run build` | ✅ exit 0 |
| Bruno seluruh koleksi (`dist/main.js`, `JWT_EXPIRES_IN=300`) | ✅ 82 request, 129/129 tes; log server 0 error |
| Pesan P2003 asli (insert dengan `userId` fiktif, gagal; 0 baris tertulis) | ✅ hanya nama constraint `Book_userId_fkey`, tanpa nilai data — aman dicatat di log |

### Keputusan desain

- **Satu query primary key per request terautentikasi** — biaya kecil dibanding jaminan 401 yang konsisten. `/auth/me` tetap memeriksa ulang (menangani user yang terhapus di antara guard dan handler).
- **Log filter berlevel `warn`**, satu baris, berisi pesan Prisma tanpa `meta` (yang memuat detail adapter database). `TestingLogger` dari `@nestjs/testing` membuang `warn`, sehingga log tidak terlihat di output e2e; pemanggilannya dibuktikan di unit test.
- **Batas `page`** diturunkan dari `Number.MAX_SAFE_INTEGER` ke 90071992547409 agar offset selalu bilangan bulat aman; tetap jauh di atas kebutuhan nyata.

### Catatan

- Issue #10 dibuka kembali (2026-11-17 18:26 WIB, akun `DDDdonutss`) setelah komentar tindak lanjut; menunggu konfirmasi Team Lead apakah disengaja. Menurut entri audit dokumen 2026-11-15, dashboard Observe sudah tanpa API key.
- `LIBRARY.txt` (salinan transkrip sesi, untracked) masih ada di root working copy; tidak ikut ter-commit.

### Dokumen yang disesuaikan

`API-CONTRACT.md` (§1.3, §4.4, §4.9, riwayat, jumlah tes); `PRD.md` v1.5 (§8.2); `JOBDESK-PANJI.md` v1.7 (§6, §8, §11, §13); `README.md` (versi PRD); `backend/README.md` (script, jumlah tes, keamanan).

---

## 2026-11-17 — Merge PR #25, Penutupan Ulang Issue #10, dan Rate Limiting (Issue #14)

**Pelaksana:** Panji
**Branch:** `feature/auth-rate-limit` (terhubung ke issue #14; di-fast-forward ke `main` `63ca322` sebelum diubah)
**Commit:** `f4d2a30` `feat(auth): rate limit login and register per IP`
**PR:** #26 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/26) — `Closes #14`; menunggu review dan merge Team Lead.

### Merge PR #25

PR #25 di-merge Team Lead 2026-11-17 dengan "Create a merge commit" → `main` = `63ca322`; issue #15 tertutup otomatis. Isi tree `main` identik dengan `8be53db`, yang sudah lolos unit 41/41, e2e 48/48, build, dan Bruno 82 request / 129 tes (entri sebelumnya).

### Issue #10 disesuaikan dengan kondisi kode

Issue #10 sempat dibuka kembali. Atas permintaan Team Lead, setiap butir checklist dicocokkan dengan kondisi kode di `main` (`63ca322`) sebelum dicentang:

| Butir checklist | Bukti | Status |
|---|---|---|
| Tim memutuskan: pertahankan atau hapus | Diputuskan hapus (entri "Penghapusan Integrasi NestJS Observe") | ✅ |
| Terapkan keputusan dan jalankan ulang e2e + Bruno | PR #18; saat itu e2e 31/31 dan Bruno 73/115. Kini: 0 referensi Observe di kode, konfigurasi, test, lockfile; `node_modules/@nestjs/observe` tidak ada; `dist/` bersih; `.env` lokal tanpa `OBSERVE_*` | ✅ |
| Catat keputusan di log (isu #8, tabel Security Review) | Baris isu #8: "✅ Closed, dihapus di PR #18" | ✅ |

Ketiga butir dicentang di deskripsi issue, bukti ditambahkan sebagai komentar, dan issue ditutup kembali (*completed*).

### Keputusan desain rate limiting

- **`@nestjs/throttler` 6.7.1**, paket resmi NestJS (direkomendasikan `backend/AGENTS.md`). Versi 6.8.0 tidak dipakai karena baru dirilis 2026-11-16; 6.7.1 (2026-09-24) sudah mendukung Nest 12 dan tidak punya dependensi runtime. Lockfile hanya bertambah blok paket ini; `npm install` melaporkan 0 vulnerability.
- **Cakupan:** `@UseGuards(ThrottlerGuard)` hanya pada `POST /auth/register` dan `POST /auth/login`; hitungan per route per IP. Guard berjalan sebelum `ValidationPipe`, sehingga request tidak valid tetap dihitung. Endpoint lain tidak dibatasi.
- **Batas:** `AUTH_RATE_LIMIT_PER_MINUTE` (default 5, sesuai usulan issue #14), TTL 1 menit. Variabel ini diperlukan karena koleksi Bruno lengkap mengirim 12 request register dan 6 request login dalam beberapa detik; untuk menjalankannya, batas dinaikkan sementara (mis. 50). Nilai tidak valid → aplikasi gagal start.
- **Respons:** 429 `"Terlalu banyak percobaan. Coba lagi nanti."` dengan header `Retry-After` (detik).
- **Batasan:** hitungan in-memory per proses (hilang saat restart, tidak dibagi antar-instance); pelacakan berdasarkan `req.ip`, sehingga di belakang reverse proxy perlu `trust proxy`. Ini menggantikan "Risiko yang Diterima: belum ada rate limiting" (entri 2026-11-13).

### Test-driven development

1. **Merah:** `rate-limit.config.spec.ts` gagal dimuat (modul belum ada). Setelah modul konfigurasi dibuat, e2e: 2 gagal dari 51 — percobaan ke-6 login → 401 dan ke-6 register → 400 (belum ada pembatasan).
2. **Hijau:** unit 52/52, e2e 51/51.

### Perubahan

| Pekerjaan | File | W | C | T | S |
|---|---|---|---|---|---|
| Dependensi `@nestjs/throttler` 6.7.1 | `package.json`, `package-lock.json` | ✅ | ✅ | ✅ | ✅ |
| `ThrottlerModule.forRootAsync` (TTL 1 menit, batas dari env, pesan 429) | `src/auth/auth.module.ts` | ✅ | ✅ | ✅ | ✅ |
| Validasi `AUTH_RATE_LIMIT_PER_MINUTE` (fail-fast) | `src/auth/rate-limit.config.ts` (+ spec, 11 tes) | ✅ | ✅ | ✅ | — |
| `ThrottlerGuard` pada register dan login | `src/auth/auth.controller.ts` | ✅ | ✅ | ✅ | ✅ |
| E2E: aplikasi utama `overrideGuard(ThrottlerGuard)`; instance terpisah menguji 429 + `Retry-After`, hitungan terpisah, `/auth/me` tidak dibatasi (3 tes) | `test/app.e2e-spec.ts` | ✅ | ✅ | ✅ | — |
| Dokumentasi variabel baru | `.env.example`, `backend/README.md` | ✅ | — | — | — |

### Verifikasi

| Uji | Hasil |
|---|---|
| `tsc --noEmit` (`tsconfig.json` dan `tsconfig.build.json`) | ✅ exit 0 |
| `npm run lint` | ✅ exit 0 |
| Prettier | ✅ |
| Unit test | ✅ 52/52 |
| `npm run test:e2e` | ✅ 51/51 |
| `npm run build` | ✅ exit 0 |
| Server hasil build, batas default: 6× login salah dari IP yang sama (curl) | ✅ 5× 401, ke-6 → 429 dengan body di atas dan `Retry-After: 60`; register tetap punya hitungan sendiri (400) |
| Startup `AUTH_RATE_LIMIT_PER_MINUTE=abc` | ✅ gagal start (exit 1), pesan menyebut variabelnya |
| Bruno seluruh koleksi dengan `AUTH_RATE_LIMIT_PER_MINUTE=50` | ✅ 82 request, 129/129 tes; 0 respons 429; log server 0 error |

### Dokumen yang disesuaikan

`API-CONTRACT.md` (§1.5, §2.1, §2.2, §2.4 baru, riwayat, jumlah tes); `PRD.md` v1.6 (§8.1); `JOBDESK-PANJI.md` v1.8 (§6, §8, §9, §11, §13); `README.md` (versi PRD); `backend/README.md` (env, script, jumlah tes, Bruno, struktur, keamanan); `backend/.env.example`.

---

## 2026-11-17 — Merge PR #26, Unit Test Tambahan, dan CI GitHub Actions (Issue #23)

**Pelaksana:** Panji
**Branch:** `chore/tests-ci` (terhubung ke issue #23, dibuat dengan `gh issue develop` dari `main` `278e95c`)
**Commit:**
- `d28b47c` `test: cover auth and book write paths and add GitHub Actions CI`
- perbaikan warning lint dan commit dokumen ini (lihat PR)

**PR:** #27 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/27) — `Closes #23`; menunggu review dan merge Team Lead. Tidak ada perubahan kode aplikasi.

### Merge PR #26

PR #26 di-merge Team Lead 2026-11-17 dengan "Create a merge commit" → `main` = `278e95c`; issue #14 tertutup otomatis. Isi tree `main` identik dengan `dda51e8`, yang sudah lolos unit 52/52, e2e 51/51, build, dan Bruno 82 request / 129 tes (entri sebelumnya).

### Checklist issue #23

| Butir | Hasil |
|---|---|
| Unit test `AuthService` (register, login, `getCurrentUser`) | ✅ 11 tes baru: hash bcrypt tersimpan (bukan password asli), batas 72 byte sebelum query, duplikat → 409, race P2002 → 409, error lain diteruskan, login sukses tanpa `passwordHash`, pesan 401 seragam (password salah, email tidak terdaftar, > 72 byte), `getCurrentUser` → 401 bila user hilang |
| Unit test `jwt.config` | ✅ `getJwtSecret`: kosong / < 32 karakter ditolak, ≥ 32 diterima (4 tes); `getJwtExpiresIn` sudah ada sejak PR #24 |
| Unit test pemetaan error `BooksService` | ✅ 7 tes: `update`/`remove` dibatasi `id` + `userId`, P2025 → 404 "Buku tidak ditemukan", body kosong → 400 tanpa query, validasi `categoryId`, error lain diteruskan ke filter global |
| Token kedaluwarsa → 401 | ✅ E2E: token bertanda tangan valid dengan `exp` lewat 60 detik → 401 di `/auth/me` dan `/books` |
| Token user terhapus, `page` sangat besar, search `%`/`_` | ✅ Sudah tercakup e2e sejak PR #24 dan #25 |
| Register paralel (jalur P2002) | ✅ E2E: 5 request bersamaan dengan email sama → tepat satu 201, empat 409 "Email sudah terdaftar", satu baris di database |
| GitHub Actions | ✅ `.github/workflows/ci.yml` |

### CI GitHub Actions

`.github/workflows/ci.yml` berjalan pada setiap pull request ke `main` dan setiap push ke `main`: `npm ci`, lint, type check (`tsc --noEmit`), cek format Prettier, unit test, build, lalu `prisma migrate deploy` + seed + e2e terhadap service container PostgreSQL 18 (database baru setiap run). Versi disamakan dengan lingkungan lokal Team Lead (Node 26.13, npm 12, PostgreSQL 18.6). `JWT_SECRET` di workflow adalah nilai khusus CI untuk token uji, bukan secret aplikasi. Koleksi Bruno tidak dijalankan di CI (membutuhkan server berjalan).

Run pertama pada PR #27 (commit `d28b47c`, run `44093572998`): ✅ semua langkah sukses — unit 74/74, migration 1 diterapkan, seed 6 kategori, e2e 53/53. Log run memuat satu warning oxlint (`require-array-sort-compare` pada `.sort()` di test register paralel) yang tidak terlihat secara lokal karena output lint tidak ditampilkan; diperbaiki di commit berikutnya (`.sort((a, b) => a - b)`), dan oxlint lokal kini tanpa warning. Log CI juga menunjukkan bahwa warning ini satu-satunya di seluruh kode, jadi PR sebelumnya bersih.

### Uji mutasi

Kode aplikasi dirusak sementara satu per satu (lalu dikembalikan dengan `git checkout`) untuk memastikan test benar-benar menangkap kesalahan:

| Mutasi | Hasil |
|---|---|
| Batas 72 byte bcrypt dihapus | ✅ unit `AuthService` gagal |
| Penanganan P2002 di register dihapus | ✅ unit `AuthService` gagal; e2e register paralel gagal setelah assertion diperketat (lihat catatan) |
| P2025 tidak dipetakan ke 404 | ✅ unit `BooksService` gagal |
| `userId` dihapus dari `where` di `update` / `remove` | ✅ unit `BooksService` gagal |
| Batas `JWT_SECRET` menjadi 31 karakter | ✅ unit `jwt.config` gagal |
| `ignoreExpiration: true` | ✅ e2e token kedaluwarsa gagal |

Catatan: pada percobaan pertama, mutasi P2002 tidak terdeteksi e2e karena filter global (PR #24) tetap mengubah P2002 menjadi 409 dengan pesan umum "Data sudah ada". Assertion diperketat agar memeriksa pesan domain "Email sudah terdaftar". Satu mutasi awal juga salah sasaran (`sed` mengenai `findOne`, bukan `update`) dan diulang dengan target yang benar.

### Verifikasi lokal

| Uji | Hasil |
|---|---|
| `tsc --noEmit` | ✅ exit 0 |
| oxlint | ✅ exit 0, tanpa warning |
| Prettier | ✅ |
| Unit test | ✅ 74/74 (sebelumnya 52) |
| `npm run test:e2e` | ✅ 53/53 (sebelumnya 51) |

### Dokumen yang disesuaikan

`API-CONTRACT.md` (jumlah tes, catatan CI, riwayat); `JOBDESK-PANJI.md` v1.9 (§11, §13); `README.md` (stack: CI); `backend/README.md` (script, jumlah tes, bagian CI).

---

## 2026-11-17 — Merge PR #27 dan Kelengkapan Tugas Frontend (Issue #12)

**Pelaksana:** Panji
**Branch:** `docs/record-pr-27` (dari `main` `08be376`; dokumen saja)

### Merge PR #27

PR #27 di-merge Team Lead 2026-11-17 dengan "Create a merge commit" → `main` = `08be376`; issue #23 tertutup otomatis. Isi tree `main` identik dengan `353659f`. CI pada push ke `main` (run `44096751433`): ✅ sukses.

### Issue #12 dilengkapi

Atas permintaan Team Lead, deskripsi #12 ditulis ulang agar tugas Frontend Developer (X) jelas; judul menjadi "Frontend: aplikasi Next.js dan integrasi dengan backend API". Isinya: 4 tahap (setup, autentikasi, kelola buku, dashboard; satu PR per tahap), tabel penanganan respons per status, loading/empty/error state, catatan teknis, aturan kerja, dan kriteria selesai (28 butir checklist). Kesembilan butir lama tercakup. Yang sebelumnya belum ada: loading dan empty state (MASTER-PROMPT §3.2), respons 429 (PR #26), dan 401 di semua endpoint termasuk token milik akun yang sudah dihapus (PR #25). Komentar perubahan ditambahkan di issue.

Catatan teknis di issue diverifikasi lebih dulu terhadap server hasil build dari `main`:

| Pemeriksaan | Hasil |
|---|---|
| Preflight `PATCH` dari `http://localhost:3000` | ✅ 204; metode `PATCH` serta header `Authorization` dan `Content-Type` diizinkan |
| Request dari origin lain (`http://localhost:3002`) | Tanpa header CORS → diblokir browser; frontend harus berjalan di port 3000 |
| 429 dari origin 3000 | `Access-Control-Allow-Origin` dan `Retry-After: 60` ada, tetapi tanpa `Access-Control-Expose-Headers` → `Retry-After` tidak terbaca JavaScript di browser |
| Body 401 dari guard dan 400 validasi | Sesuai API Contract §1.5 |
| Dokumentasi resmi Next.js | Environment variable untuk browser wajib berawalan `NEXT_PUBLIC_`; sejak v16 script `lint` hanya dibuat bila ESLint atau Biome dipilih saat `create-next-app` |

API Contract §2.4 diberi catatan tentang `Retry-After`. Perbaikan di backend (CORS `exposedHeaders`) dicatat sebagai pekerjaan opsional.

### MASTER-PROMPT

Butir "Perbarui `MASTER-PROMPT.md` §2.2 butir 5 (dashboard)" ternyata sudah dikerjakan: isi lokal kini menyatakan dashboard sederhana masuk scope sejak PRD v1.2. Statusnya diperbarui di tabel Pekerjaan Tersisa.

---

## 2026-11-21 — Frontend (Issue #29–#34) dan Tes Bruno: Implementasi, PR #35–#41, dan Merge

**Pelaksana:** Panji
**Status:** ✅ Selesai. Frontend dan 6 request Bruno baru dibuat dan diuji lebih dulu di working copy lokal (`main` `c7154b3`) tanpa perubahan di GitHub, atas instruksi Team Lead. Setelah dikonfirmasi, kode dikirim per tahap (satu branch dan satu PR per issue, PR #35–#40) ditambah PR #41 untuk tes Bruno, dan semuanya di-merge ke `main`. Lihat "Rilis ke GitHub".

### Aktivitas GitHub sebelumnya

| Tanggal | Aktivitas |
|---|---|
| 2026-11-18 | Commit `c7154b3` langsung ke `main` lewat web GitHub: baris `docs/MASTER-PROMPT.md` dihapus dari tabel Dokumentasi di `README.md` (CI ✅) |
| 2026-11-21 | Issue #12 diubah menjadi issue induk tanpa menyebut nama, dengan 6 sub-issue bertahap: #29 setup, #30 daftar akun/masuk/keluar, #31 daftar dan tambah buku, #32 detail/ubah/hapus, #33 cari/filter/pindah halaman, #34 dashboard. Endpoint, validasi, dan kode status di setiap issue dicocokkan dengan kode backend dan dokumentasi Next.js 16 |
| 2026-11-21 | Akun frontend `HameedaHere` menerima undangan collaborator (write) dan di-assign ke #12 (bersama `DDDdonutss`) serta #29–#34 |
| 2026-11-21 | 18 branch milik PR yang sudah merged (#1–#8, #17–#21, #24–#28) dihapus dari GitHub dan lokal. Setiap ujung branch sudah ada di `main` |
| 2026-11-21 | Branch tertaut issue dibuat dari `main` `c7154b3`: `feature/frontend-setup` (#29), `feature/frontend-auth` (#30), `feature/frontend-books` (#31), `feature/frontend-book-detail` (#32), `feature/frontend-books-search` (#33), `feature/frontend-dashboard` (#34). Bagian "Cara mengirim" di setiap issue diperbarui: perbarui branch dengan `git pull origin main` sebelum mulai |
| 2026-11-21 | Pekerjaan frontend diambil alih Team Lead: #29–#34 di-assign ke `DDDdonutss`, dan akun frontend dilepas dari #12 |
| 2026-11-21 | Atas keputusan Team Lead, branch lama tanpa PR `feature/frontend-integration` dan `chore/format-prisma` dihapus dari GitHub. Keduanya menunjuk ke `cd252f3` (merge PR #8), yang sudah ada di `main`. `docs/demo-preparation` (juga `cd252f3`) dipertahankan untuk #13 |
| 2026-11-21 | Atas permintaan Team Lead agar riwayat commit mudah dibaca, ditambahkan [`RIWAYAT-COMMIT.md`](RIWAYAT-COMMIT.md): penjelasan bahasa Indonesia untuk ke-94 commit di `main` sampai PR #43, dikelompokkan per PR. History tidak ditulis ulang (rebase atau force push), karena SHA-nya dirujuk di dokumen ini, di PR, dan di issue |

### Setup project (#29)

- `npx create-next-app@16.4.5 frontend --ts --eslint --tailwind --app --use-npm --no-cache-components` → Next.js 16.4.5, React 19.3.0, Tailwind CSS 4.3.5, ESLint 9, TypeScript 5.9; `npm audit`: 0 kerentanan.
- Versi 16.4.5 dipilih, bukan 16.4.6 yang terbaru: dirilis 2026-11-03 (≥ 2 minggu, aturan yang sama dengan dependensi backend) dan memuat perbaikan keamanan. Versi 16.4.6 (2026-11-09) hanya berisi backport perbaikan bug.
- `--no-cache-components`: bila Cache Components aktif (bawaan 16.4), `useParams()` di `/books/[id]` membuat `npm run build` gagal tanpa `<Suspense>` (dokumentasi Next.js). Semua data diambil dari browser, jadi fitur ini tidak dibutuhkan.
- `frontend/.gitignore` bawaan berisi `.env*`, sehingga `.env.example` ikut diabaikan (dibuktikan dengan `git check-ignore`). Ditambah baris `!.env.example`.
- `frontend/AGENTS.md` dibuat otomatis oleh Next.js (panduan untuk AI coding agent) dan dibiarkan. Lima SVG contoh di `public/` dihapus karena tidak dipakai.

### File per tahap

| Tahap | Issue | File di `frontend/` |
|---|---|---|
| 1 — Setup | #29 | `.env.example`, `.gitignore`, `README.md`, `app/layout.tsx` (judul, `lang="id"`), `app/globals.css` (tema terang), `lib/types.ts`, `lib/labels.ts`, `lib/auth.ts`, `lib/api.ts`, `lib/ui.ts` |
| 2 — Daftar akun, masuk, keluar | #30 | `app/page.tsx`, `app/login/page.tsx`, `app/register/page.tsx`, `app/(app)/layout.tsx`, `components/AppHeader.tsx`, `components/AuthCard.tsx`, `components/ErrorAlert.tsx`, `lib/validation.ts` |
| 3 — Daftar dan tambah buku | #31 | `app/(app)/books/page.tsx`, `app/(app)/books/new/page.tsx`, `components/BookForm.tsx`, `lib/useCategories.ts` |
| 4 — Detail, ubah, hapus | #32 | `app/(app)/books/[id]/page.tsx`, `lib/format.ts`; ganti status per baris di `app/(app)/books/page.tsx` |
| 5 — Cari, filter, pindah halaman | #33 | `app/(app)/books/page.tsx` (form cari, filter, navigasi halaman); `getBooks` di `lib/api.ts` |
| 6 — Dashboard | #34 | `app/(app)/dashboard/page.tsx`; menu Buku/Dashboard di `components/AppHeader.tsx` |

### Keputusan teknis

| Keputusan | Alasan |
|---|---|
| Token di `localStorage`, dibaca lewat `useSyncExternalStore` (`useToken`) | Tidak dibaca saat render di server (tanpa hydration mismatch) dan memenuhi aturan lint React 19 `react-hooks/set-state-in-effect`, yang di proyek ini bertipe error |
| Status "memuat" diturunkan dari data (kunci query yang menghasilkan data), bukan di-set di dalam effect | Aturan lint yang sama; data lama tidak tampil untuk query baru |
| Satu layout untuk folder `(app)`: tanpa token → `/login`; dengan token → `GET /auth/me` dulu sebelum halaman dirender | Satu tempat untuk perlindungan halaman dan header; token rusak atau kedaluwarsa tidak sempat menampilkan isi |
| `apiFetch` satu-satunya pemanggil API: 401 selain login → hapus token lalu `/login`; 5xx → pesan umum; gagal koneksi → "Tidak dapat terhubung ke server" | Tabel "Penanganan respons" di issue #29 |
| Parameter kosong tidak dikirim (`URLSearchParams`); `PATCH` hanya berisi field yang berubah; "Tanpa kategori" dikirim sebagai `null` | Backend menolak `status=`, `categoryId=`, dan `page=` kosong, `categoryId: ""`, dan field asing (diuji terhadap DTO backend) |
| Kategori diambil sekali per halaman lalu diteruskan ke `BookForm` | Ditemukan saat uji: form yang diisi ulang setelah disimpan sempat mengambil kategori lagi. Sudah diperbaiki |
| Pencarian, filter, dan halaman disimpan di `useState` | `useSearchParams()` tanpa `<Suspense>` membuat `npm run build` gagal |
| Grafik kategori memakai bar CSS, tanpa library | Cukup untuk "grafik sederhana" dan tidak menambah dependensi |
| Tema terang saja (mode gelap bawaan template dihapus) | Warna `body` mode gelap menimpa kelas Tailwind sehingga kartu putih tidak terbaca |

### Verifikasi

`npm run lint` ✅ (0 error, 0 warning) dan `npm run build` ✅ (TypeScript bersih, 8 route), diulang setelah perbaikan kategori.

Uji end-to-end di browser memakai build produksi frontend (`npm run start`), terhadap backend (`npm run start`) dan database lokal. Body setiap request diperiksa dengan perekam `fetch` yang disisipkan ke halaman.

| Area | Hasil |
|---|---|
| Daftar akun | Form kosong → 3 pesan validasi tanpa request; berhasil → langsung `/books` dengan header "Halo, Tester A" |
| Tambah buku | Judul berisi spasi saja dan penulis kosong ditolak sebelum dikirim; body `POST /books` hanya berisi `title`, `author`, `status`, `categoryId`; "Tanpa kategori" = `null`; buku terbaru paling atas |
| Pindah halaman | 12 buku → halaman 1 berisi 10, halaman 2 berisi 2; tombol nonaktif di posisi yang benar; request `GET /books?page=2` |
| Filter dan cari | Ganti filter di halaman 2 → kembali ke halaman 1; status + kategori digabung (4 buku); pilihan "Semua" menghapus parameter; cari "  cLeAn  " → `?search=cLeAn` menemukan "Clean Code"; tanpa hasil → "Tidak ada buku yang cocok." tanpa navigasi halaman; tidak ada request dengan parameter kosong |
| Ganti status di daftar | Body `PATCH` = `{"status":"COMPLETED"}`; baris ikut berubah |
| Detail, ubah, hapus | Tanggal tampil dalam waktu lokal; ubah judul → body hanya `{"title":…}`; "Tanpa kategori" → `{"categoryId":null}`; tanpa perubahan → "Tidak ada perubahan." tanpa request; konfirmasi hapus dibatalkan → tidak ada `DELETE`; hapus → `DELETE /books/:id`, kembali ke daftar (11 buku) |
| Dashboard | Total, per status, dan per kategori sama dengan data `GET /books`; kategori terbanyak di atas; akun tanpa buku → "Belum ada buku." tanpa kartu atau grafik |
| Alamat tidak valid | `/books/abc` (400) dan UUID yang tidak ada (404) → "Buku tidak ditemukan" |
| Keluar dan perlindungan halaman | Keluar → token terhapus, ke `/login`; `/books` tanpa token → `/login`; token acak → `/login` dan token dihapus |
| Dua akun | Akun B tidak melihat buku akun A; alamat buku milik A → "Buku tidak ditemukan" |
| Error masuk dan daftar akun | Password salah → "Email atau password salah"; email yang sudah terdaftar (huruf besar) → "Email sudah terdaftar"; email berspasi tetap bisa masuk |
| Rate limit (batas bawaan 5) | Percobaan masuk ke-6 dalam satu menit → "Terlalu banyak percobaan. Coba lagi nanti."; tombol nonaktif selama request |
| Backend mati | "Tidak dapat terhubung ke server" |
| Console browser | Tidak ada error aplikasi, selain log jaringan untuk respons 4xx yang memang diuji |

Catatan pengujian:

- Playwright MCP tidak bisa dipakai karena Google Chrome tidak terpasang di lokasi yang dicarinya. Pengujian memakai browser bawaan aplikasi Claude.
- Perekam `fetch` versi pertama belum menangani objek `URL` dari router Next.js, sehingga beberapa perpindahan halaman jatuh ke muat ulang penuh. Ini kesalahan alat uji (stack trace menunjuk ke skrip sisipan), bukan aplikasi. Setelah perekam diperbaiki, perpindahan halaman tetap di sisi klien.
- Proses backend yang dijalankan di latar belakang sempat tertinggal setelah dihentikan dan memakai port 3001. Proses itu dihentikan berdasarkan PID dan command line-nya sebelum uji rate limit diulang.
- Dua akun uji (`fe-e2e-…@example.com`) beserta 11 bukunya dihapus dari database lokal setelah pengujian, dalam satu transaksi yang memastikan tepat 2 akun terhapus.

### Koleksi Bruno: audit dan 4 kasus kontrak frontend

Atas pertanyaan Team Lead apakah koleksi Bruno tertinggal: koleksi terakhir diubah 2026-11-17 (PR #25), dan sesudahnya tidak ada perubahan endpoint (rate limit PR #26 sengaja diuji di e2e; PR #27–#28 tanpa perubahan API). Dijalankan terhadap backend saat ini dengan CLI `@usebruno/cli@4.3.0`: ✅ 82/82 request, 129/129 tes.

Empat perilaku yang kini diandalkan frontend (issue #31–#33) belum punya request uji. Ditambahkan 6 request di folder mandiri `06 Hardening` (seq 10–15), memakai user hardening milik run itu sendiri:

| Seq | Request | Yang diuji |
|---|---|---|
| 10 | `GET /books?status=&categoryId=&page=` | 400 dengan tiga pesan validasi: status, categoryId, page |
| 11 | `GET /books?search=` | 200; search kosong diabaikan, ketiga buku user tetap tampil |
| 12 | `POST /books` dengan `"categoryId": null` | 201; `categoryId` dan `category` bernilai `null` (body yang dikirim frontend untuk "Tanpa kategori") |
| 13 | `POST /books` dengan `"categoryId": ""` | 400 `categoryId must be a UUID` |
| 14 | `PATCH /books/:id` dengan `"categoryId": ""` | 400 `categoryId must be a UUID` |
| 15 | `PATCH /books/:id` berisi seluruh objek buku (`id`, `category`, `createdAt`, `updatedAt`, dan lainnya) | 400; setiap field asing disebut (`property … should not exist`) |

| Verifikasi (backend dengan `AUTH_RATE_LIMIT_PER_MINUTE=50`) | Hasil |
|---|---|
| Seluruh koleksi | ✅ 88/88 request, 141/141 tes |
| Folder `06 Hardening` saja (tetap mandiri) | ✅ 15/15 request, 26/26 tes |
| Pesan validasi dicocokkan dengan DTO backend | ✅ termasuk `limit=` kosong → 400, dicatat di API Contract §4.4 |

Akun uji dari run audit (6 akun) dan run verifikasi (7 akun) beserta bukunya dihapus dari database lokal setelah pengujian, masing-masing dalam transaksi yang memastikan jumlahnya tepat; jumlah user kembali 94 seperti sebelum pengujian.

### Rilis ke GitHub

Setelah Team Lead mengambil alih pekerjaan frontend, kode dikirim per tahap: satu branch dan satu PR per issue, di-merge berurutan dengan "Create a merge commit" setelah CI lolos. Lima file dipakai lintas tahap (`lib/api.ts`, `lib/validation.ts`, `README.md`, `components/AppHeader.tsx`, `app/(app)/books/page.tsx`). Versi per tahapnya dipotong dari kode akhir, sehingga setiap PR hanya berisi fitur tahapnya dan bagian yang sama identik dengan kode akhir. Sebelum setiap commit, `npm run lint` dan `npm run build` lolos dan file yang berubah sama persis dengan daftar file tahap.

| Tahap | Issue | Branch | Commit | PR | Merge commit |
|---|---|---|---|---|---|
| 1 — Setup | #29 | `feature/frontend-setup` | `727be34` | #35 | `2ca49f9` |
| 2 — Daftar akun, masuk, keluar | #30 | `feature/frontend-auth` | `cd92f47` | #36 | `c874245` |
| 3 — Daftar dan tambah buku | #31 | `feature/frontend-books` | `c886156` | #37 | `b0bd861` |
| 4 — Detail, ubah, hapus | #32 | `feature/frontend-book-detail` | `08c85d0` | #38 | `dd98ef5` |
| 5 — Cari, filter, pindah halaman | #33 | `feature/frontend-books-search` | `f9a90f1` | #39 | `663892f` |
| 6 — Dashboard | #34 | `feature/frontend-dashboard` | `b09e8b0` | #40 | `ede065b` |
| Tes Bruno dan API Contract | — | `test/bruno-frontend-contract` | `729d97b`, `a1709f4` | #41 | `2559e7b` |

- Issue #29–#34 tertutup otomatis oleh `Closes #…` di PR masing-masing. CI backend lolos di setiap PR.
- Setelah PR #40, ke-32 file `frontend/` di `main` sama persis dengan kode yang diuji di browser.
- Branch setiap PR dihapus setelah di-merge.

**Uji akhir di `main` (`ede065b`):** build produksi frontend (`next start`) terhadap backend dan database lokal, memakai akun uji baru yang dihapus lagi setelahnya (jumlah user kembali 94). Kode frontend dan backend di `main` setelah PR #41 sama dengan yang diuji. Semua ✅:

| Alur | Hasil |
|---|---|
| Daftar akun | Langsung masuk ke `/books`; header menampilkan nama pengguna serta menu Buku dan Dashboard; tampil "Belum ada buku." |
| Tambah buku | Buku berkategori dan buku "Tanpa kategori" tampil, terbaru di atas, dengan jumlah "2 buku" |
| Ganti status dari daftar | Tersimpan dan tetap sama setelah halaman dimuat ulang |
| Ganti status yang gagal (#32) | Buku dihapus lewat API tanpa memuat ulang daftar, lalu statusnya diganti: tampil "Buku tidak ditemukan", pilihan kembali ke status lama dan aktif lagi |
| Cari dan filter | "CLEAN code" menemukan "Clean Code Smoke" ("1 buku", "Halaman 1 dari 1"); ditambah filter Selesai dibaca → "Tidak ada buku yang cocok." tanpa navigasi halaman |
| Dashboard | Total 1, Sedang dibaca 1, Technology 1 buku (100%); menu Dashboard ditandai aktif |
| Detail, ubah, hapus | Dibuka dari tautan judul; tanggal dalam waktu lokal; ubah judul → "Perubahan disimpan"; hapus meminta konfirmasi berisi judul buku, lalu kembali ke daftar yang kosong |
| Keluar dan token tidak valid | Keluar menghapus token dan membuka `/login`; `/books` sesudahnya diarahkan ke `/login`; token diganti teks acak → token dihapus dan diarahkan ke `/login` |

### Dokumen yang disesuaikan

`README.md` (stack, status, struktur, Quick Start frontend); `frontend/README.md` (baru); `backend/README.md` (jumlah request/tes Bruno); `docs/API-CONTRACT.md` (§4.2 `categoryId` string kosong, §4.4 parameter query kosong, jumlah tes, riwayat; tanpa perubahan endpoint); `docs/PRD.md` §12 (DoD frontend dicentang, kecuali demo); `docs/JOBDESK-PANJI.md` v1.10 (§9, §10, §11); dokumen ini.

### Belum dikerjakan

- Tes otomatis frontend dan job CI frontend (opsional di #12).
- Telemetri anonim Next.js masih aktif; keputusan ada di Team Lead. Cara mematikannya tertulis di `frontend/README.md`.
- Opsional untuk Bruno: folder 429 yang dijalankan terpisah dengan batas 5; pencarian `\`; `page=0`/`limit=0`; alamat yang tidak dikenal (404 JSON); mematok versi CLI di `backend/README.md`; README khusus koleksi.
- Persiapan demo (#13).

---

## 2026-12-19 — Audit Menyeluruh, Perbaikan, dan Clean Code

**Pelaksana:** Panji
**Branch:** `claude/perbaikan-peningkatan-2d23fa` (dari `main` `b9ef62d`)
**PR:** #45 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/45) — menunggu review dan merge Team Lead
**Commit:**
- `aa96605` `refactor(backend): replace comments with self-explanatory code`
- `ffd31a0` `refactor(frontend): replace comments with self-explanatory code`
- `732094b` `fix(books): reject null status when creating a book`
- `7179030` `fix(security): expose Retry-After, hide X-Powered-By, and pin JWT to HS256`
- `5fc6e4b` `chore(backend): format and lint every TypeScript file CI checks`
- `7487168` `build(frontend): add Vitest for unit tests`
- `f8fba23` `fix(frontend): reject emails the backend rejects`
- `e9fd2dd` `fix(frontend): harden the API client`
- `6fc4af7` `fix(frontend): keep book list state in the URL and recover from session errors`
- `a2145fb` `feat(frontend): add page titles, a 404 page, and security headers`
- `08dceb6` `ci: run frontend lint, unit tests, and build`
- commit dokumen ini

Team Lead meminta seluruh kekurangan dicari dan diperbaiki, lalu kode dibuat clean code tanpa komentar. Fitur baru belum ditambahkan; daftar usulan fitur diserahkan ke Team Lead.

### Clean code

Semua komentar dihapus dari kode backend (`src/`, `test/`, `prisma/`, file konfigurasi, workflow CI, `.env.example`) dan frontend (`app/`, `components/`, `lib/`, konfigurasi, `.env.example`). Makna yang sebelumnya dibawa komentar dipindahkan ke nama dan struktur:

| Area | Sebelum | Sesudah |
|---|---|---|
| Kode error Prisma | String `'P2002'`, `'P2003'`, `'P2025'` + komentar | `PrismaErrorCode` dan `hasPrismaErrorCode()` (`src/prisma/prisma-errors.ts`), dipakai `AuthService`, `BooksService`, dan filter global |
| `AuthService.register` | Langkah bernomor dalam komentar | `ensureEmailIsAvailable()`, `createUser()`, konstanta `BCRYPT_COST` dan pesan error |
| `BooksService.getStats` | Satu fungsi panjang dengan komentar | `toCategoryStats()`, `findCategoryNames()`, `createEmptyStatusCounts()`, `toUpdateData()` |
| Konfigurasi JWT dan rate limit | Komentar penjelasan format | `parseDurationInSeconds()`, `parseWholeNumber()` |
| DTO update buku | `isPresent` + komentar "boleh tidak dikirim, tidak boleh null" | Decorator `@IsOptionalButNotNull()` (`src/common/validators/`) |
| Frontend | Komentar arti `undefined`/`null` dan format tanggal | Tipe `NotReadYet`, `SignedOut`, `IsoDateTime`; konstanta `SAME_TAB_TOKEN_CHANGE_EVENT`, `NO_CATEGORY` |

Commit `aa96605` dan `ffd31a0` tidak mengubah perilaku: lint, typecheck, unit 74/74, e2e 53/53, dan build backend, serta lint dan build frontend lolos sebelum commit. Yang sengaja tidak diubah: file hasil generate, `package-lock.json`, migration yang sudah diterapkan (checksum Prisma), `.gitignore`, dan dokumen Markdown. Konvensi ini dicatat di `README.md`, `backend/README.md` §8, dan `frontend/README.md` §6.

### Temuan dan perbaikan

Bug direproduksi lebih dulu (tes gagal atau skenario browser gagal), baru diperbaiki.

| # | Temuan | Perbaikan | Bukti |
|---|---|---|---|
| 1 | `POST /books` dengan `"status": null` → **500**: `@IsOptional()` juga meloloskan `null`, lalu Prisma menolaknya | `@IsOptionalButNotNull()` pada `status` → 400 | E2E merah (500) → hijau (400) |
| 2 | Header `Retry-After` pada 429 tidak terbaca JavaScript di browser (pekerjaan tersisa sejak 2026-11-17) | `exposedHeaders: ['Retry-After']`; frontend menampilkan "Coba lagi dalam N detik" | E2E memeriksa `Access-Control-Expose-Headers`; browser menampilkan "Coba lagi dalam 60 detik" lalu "9 detik" |
| 3 | Backend mengirim `X-Powered-By: Express` | Dinonaktifkan | E2E merah → hijau; `curl` tanpa header |
| 4 | Token HS512 dengan secret yang sama diterima (algoritma tidak dipatok) | Tanda tangan dan verifikasi hanya HS256 | E2E merah (200) → hijau (401) |
| 5 | `npm run format` tidak menyentuh `prisma/`, padahal CI memeriksanya; `passWithNoTests` tidak relevan lagi | `format`, `format:check` (dipakai CI), dan `lint` mencakup `prisma/` dan konfigurasi root | Script dijalankan, semua lolos |
| 6 | Frontend: saat filter status aktif, buku yang statusnya diganti tetap tampil dan jumlahnya basi; dua baris yang disimpan bersamaan bisa saling membuka kunci | Daftar dimuat ulang bila buku tidak lagi cocok; kunci simpan per buku | Browser: sebelum perbaikan tetap "5 buku", sesudahnya buku hilang dan "3 buku" |
| 7 | Frontend: pencarian, filter, dan halaman hilang setelah membuka detail lalu kembali, setelah Back, dan setelah muat ulang | Disimpan di alamat (`/books?status=READING&page=2`); tautan kembali dan hapus buku kembali ke daftar terakhir | Browser: sebelum perbaikan filter kembali "Semua status" (12 buku), sesudahnya tetap |
| 8 | Frontend: bila server mati saat `GET /auth/me`, halaman buntu tanpa tombol | Tombol "Coba lagi" dan "Keluar" | Browser: backend dimatikan lalu dinyalakan, "Coba lagi" memulihkan halaman tanpa muat ulang |
| 9 | Frontend: `/login` dan `/register` tetap tampil bagi pengguna yang sudah masuk | Diarahkan ke `/books` (atau halaman asal) | Browser |
| 10 | Frontend: sesi berakhir → dibawa ke `/login` tanpa penjelasan dan tidak kembali ke halaman asal | `/login?next=…&reason=expired` dengan pesan "Sesi Anda telah berakhir"; `next` divalidasi agar tidak bisa mengalihkan ke situs lain | Unit test + browser (token dirusak → pesan → masuk → kembali ke `/books?status=READING`) |
| 11 | Frontend: request tanpa batas waktu ("Memuat…" selamanya bila server menggantung) | Dibatalkan setelah 15 detik dengan pesan "Server tidak merespons. Coba lagi." | Unit test (fake timers) |
| 12 | Frontend: `NEXT_PUBLIC_API_URL` berakhiran `/` menghasilkan `//books` | Garis miring di akhir dibuang | Unit test |
| 13 | Frontend: email seperti `a@b.c` lolos validasi frontend tetapi ditolak backend dengan pesan berbahasa Inggris | Domain tingkat atas minimal 2 karakter | Unit test |
| 14 | Frontend belum punya tes otomatis dan job CI (pekerjaan tersisa #12) | Vitest, 64 unit test di `lib/`; job CI frontend (lint, unit test, build) | `npm test`, YAML divalidasi |
| 15 | Frontend: semua tab berjudul "Personal Library", halaman 404 bawaan berbahasa Inggris, tanpa header keamanan | Judul per halaman ("Daftar Buku · Personal Library"), halaman 404 berbahasa Indonesia, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, tanpa `X-Powered-By` | Browser + `curl -I` |
| 16 | Dashboard kosong menautkan ke daftar buku, bukan ke form tambah | Tautan "Tambah buku pertama" ke `/books/new` | Kode |

Kesalahan sendiri yang tertangkap saat uji browser: layout `books` dengan judul string memutus template judul untuk halaman anaknya (detail buku hanya berjudul "Detail Buku"). Layout `books` kini ikut mendefinisikan template, dan semua judul diperiksa ulang.

### Dependensi baru

Frontend (dev saja): `vitest` 4.1.12 dan `vite` 8.3.8, versi yang sama dengan backend. Percobaan pertama menarik `vite` 8.4.4 (rilis 2026-12-15) dan beberapa paket transitif yang lebih baru dari dua minggu (mis. `postcss` 8.5.35), sehingga instalasi diulang dengan `npm install --before=2026-12-04`. Hasilnya: semua paket baru dirilis sebelum 2026-12-05 dan tidak ada versi paket lama yang berubah.

### Verifikasi

| Pemeriksaan | Hasil |
|---|---|
| Backend: `npm run lint`, `tsc --noEmit`, `npm run format:check` | ✅ |
| Backend: unit test | ✅ 74/74 |
| Backend: e2e terhadap database lokal | ✅ 56/56 (3 tes baru, 1 tes rate limit diperluas) |
| Backend: `npm run build` | ✅ |
| Frontend: `npm run lint` | ✅ 0 error, 0 warning |
| Frontend: `npm test` | ✅ 64/64 |
| Frontend: `npm run build` | ✅ 8 route + halaman 404 |
| Workflow CI | ✅ YAML divalidasi dengan `js-yaml`; berjalan pertama kali di GitHub pada PR #45 |
| Koleksi Bruno | Tidak dijalankan ulang: tidak ada perubahan endpoint, dan perilaku baru diuji e2e |

Uji browser memakai build produksi frontend (`next start`, port 3100) terhadap backend hasil build (port 3101, `CORS_ORIGIN` diarahkan ke port 3100) dan database lokal, agar tidak bentrok dengan port 3000/3001:

| Alur | Hasil |
|---|---|
| Daftar akun | Langsung masuk ke `/books` |
| Filter "Sedang dibaca" + ganti status "Clean Code" ke "Selesai dibaca" | Buku hilang dari daftar, "4 buku" → "3 buku", URL `/books?status=READING` |
| Filter status + kategori → detail buku → "← Kembali ke daftar buku" | Kembali ke `/books?status=READING&categoryId=…` dengan kedua filter dan 3 buku |
| Halaman 2 → detail → tombol Back browser | Kembali ke `/books?page=2`; tautan kembali di Tambah Buku juga ke `/books?page=2` |
| `/login` saat sudah masuk, `/register` saat sudah masuk | Diarahkan ke `/books` |
| Backend dimatikan → `/books?status=READING` | "Tidak dapat terhubung ke server" dengan tombol "Coba lagi" dan "Keluar"; setelah backend hidup, "Coba lagi" memulihkan halaman dan filter |
| Token dirusak → `/books?status=READING` | Token dihapus, ke `/login?next=%2Fbooks%3Fstatus%3DREADING&reason=expired` dengan pesan sesi berakhir; setelah masuk kembali ke `/books?status=READING` |
| Keluar | Ke `/login` tanpa `next` dan tanpa pesan sesi berakhir |
| `/dashboard` tanpa sesi | Ke `/login?next=%2Fdashboard` |
| Enam kali password salah | "Terlalu banyak percobaan. Coba lagi dalam 60 detik." |
| Tambah buku `  Filosofi Teras  ` kategori Other | Tersimpan tanpa spasi berlebih, di urutan teratas, "13 buku" |
| Cari "  TERAS " → "Hapus filter" | `/books?search=TERAS` berisi 1 buku; "Hapus filter" mengosongkan kotak cari dan kembali ke 13 buku |
| Hapus buku dari detail saat daftar difilter "Ingin dibaca" | Kembali ke `/books?status=WANT_TO_READ`, "5 buku" → "4 buku" |
| `/halaman-yang-tidak-ada` | Status 404, halaman berbahasa Indonesia, judul "Halaman tidak ditemukan · Personal Library" |
| Judul tab | Masuk, Daftar Akun, Daftar Buku, Tambah Buku, Detail Buku, Dashboard — semuanya diakhiri "· Personal Library" |
| Header | Frontend: empat header keamanan tanpa `X-Powered-By`; backend: tanpa `X-Powered-By`, `Access-Control-Expose-Headers: Retry-After` |
| Console browser | Tidak ada error aplikasi; hanya log jaringan dari skenario yang sengaja diuji (backend mati, 401, 429, 404) |

### Catatan data

Uji browser membuat akun `verify.1797670291@example.com` beserta 12 buku uji di database lokal (satu buku tambahan dibuat lalu dihapus lewat aplikasi). Data dibiarkan sesuai kebijakan data uji sebelumnya dan dapat dihapus bila diinginkan. E2E membuat dan menghapus user ujinya sendiri.

### Belum dikerjakan

- Review dan merge PR #45 oleh Team Lead; `docs/RIWAYAT-COMMIT.md` diperbarui setelah merge.
- Opsional untuk Bruno: request untuk `status: null` pada `POST /books` dan token HS512.
- Telemetri anonim Next.js saat `dev`/`build` lokal masih menunggu keputusan Team Lead.
- Persiapan demo (#13).

---

## 2026-12-19 — Fitur: Urutan Daftar Buku dan Pencarian Penulis (PRD v1.7)

**Pelaksana:** Panji
**Branch:** `claude/perbaikan-peningkatan-2d23fa` (lanjutan entri sebelumnya)
**PR:** #45 (sama dengan entri sebelumnya)
**Commit:**
- `57509a5` `feat(books): sort the book list and search by author`
- `b5d976c` `feat(frontend): sort the book list and search by author`
- `33ee42c` `test(api): remove comments from the Bruno collection`
- `2eac3e5` `test(api): cover sorting and author search in Bruno`
- commit dokumen ini

Team Lead memilih fitur no. 1 dari daftar usulan: urutkan daftar buku (terbaru, judul, penulis) dan cari berdasarkan penulis.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| Satu kotak cari untuk judul **atau** penulis, bukan kotak terpisah | Paling sederhana bagi pengguna; parameter `search` yang sudah ada cukup diperluas, tanpa parameter baru |
| `sort` berupa satu enum: `newest` (bawaan), `title`, `author` | Cocok dengan pilihan di layar; lebih sederhana dan mudah divalidasi daripada pasangan `sortBy` + `order` |
| Urutan cadangan: `title` → terbaru → `id`; `author` → judul → `id`; `newest` → `id` | Urutan stabil antarhalaman walau ada judul atau penulis yang sama |
| `sort` kosong atau tidak dikenal → 400 | Sama dengan parameter lain (`status=`, `page=`, dst.) |
| Urutan A–Z memakai `ORDER BY` biasa | Collation database lokal (`English_United States.1252`) dan image Docker CI (`en_US.utf8`) sama-sama tidak membedakan huruf besar/kecil; diperiksa langsung: `apple, ápple, Banana, cherry, Zebra` |
| Di frontend, urutan tersimpan di alamat (`?sort=title`) dan hanya dikirim bila bukan "Terbaru" | Konsisten dengan pencarian dan filter; "Hapus filter" mengosongkan pencarian dan filter tetapi urutan tetap, karena urutan adalah pilihan tampilan, bukan filter |

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu: unit backend 8 gagal (nilai `sort` belum divalidasi, `orderBy` dan `where` belum berubah), e2e 8 gagal (`sort` masih ditolak sebagai field asing, urutan salah, penulis tidak dicari), unit frontend 9 gagal.

| Pemeriksaan | Hasil |
|---|---|
| Backend unit | ✅ 86/86 (12 baru: nilai `sort`, `where` judul ATAU penulis dengan escape, `orderBy` per urutan) |
| Backend e2e | ✅ 64/64 (8 baru: urutan judul dan penulis tanpa membedakan huruf besar/kecil, `newest` = tanpa `sort`, cari penulis, cari penulis + filter status, `sort` kosong/tidak dikenal → 400) |
| Backend lint, typecheck, format, build | ✅ |
| Frontend unit | ✅ 69/69 (5 baru) |
| Frontend lint, build | ✅ |
| Bruno lengkap | ✅ 100 request, 159/159 tes (folder baru `07 Sort and Search`: 12 request, 18 tes, juga lolos dijalankan sendiri) |

Komentar di koleksi Bruno (15 baris dan satu blok `docs`) juga dihapus, sesuai konvensi tanpa komentar; koleksi lengkap tetap lolos.

Uji browser (build produksi frontend terhadap backend dan database lokal, akun uji yang sama dengan entri sebelumnya):

| Alur | Hasil |
|---|---|
| Tampilan | Label "Cari judul atau penulis"; pilihan "Urutkan": Terbaru, Judul (A–Z), Penulis (A–Z) |
| Urutkan Judul (A–Z) | `/books?sort=title`: A Brief History of Time, Atomic Habits, Bumi Manusia, Clean Code, … |
| Urutkan Penulis (A–Z) → halaman 2 | `/books?sort=author&page=2`: Stephen Hawking, Yuval Noah Harari; halaman 1 diawali Andrea Hirata |
| Cari "MARTIN" saat urut penulis | `/books?search=MARTIN&sort=author`: Martin Fowler — Refactoring, Robert C. Martin — Clean Code (2 buku, cocok dari nama penulis) |
| "Hapus filter" | `/books?sort=author`: pencarian kosong, urutan penulis tetap, 12 buku |
| Tombol Back browser | Kembali ke `search=MARTIN&sort=author` dengan isi kotak cari dan pilihan urutan yang sama |

Dua run Bruno (koleksi lengkap, lalu folder `07 Sort and Search` saja) membuat user dan buku uji baru di database lokal, seperti dijelaskan di `backend/README.md` (folder `07` membuat satu user `sort.*@example.com` dan lima buku per run). Data dibiarkan sesuai kebijakan data uji.

### Dokumen yang disesuaikan

`PRD.md` v1.7 (FR-10, FR-15, §8.2, §9, §12); `API-CONTRACT.md` (§4.4 `sort` dan `search` penulis, jumlah tes, riwayat); `README.md`; `backend/README.md` (endpoint, jumlah tes, Bruno); `frontend/README.md` (halaman `/books`, jumlah tes); `JOBDESK-PANJI.md` v1.12; dokumen ini.

---

## 2026-12-19 — Fitur: Ekspor dan Impor CSV (PRD v1.8)

**Pelaksana:** Panji
**Branch:** `feature/book-csv` (dari `claude/perbaikan-peningkatan-2d23fa` `5c24e6e`, branch PR #45)
**PR:** #46 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/46), base `claude/perbaikan-peningkatan-2d23fa` — menunggu review, di-merge setelah PR #45. CI hanya berjalan untuk PR ke `main`, jadi baru berjalan setelah base pindah ke `main`
**Commit:**
- `99a274e` `feat(books): export and import the collection as CSV`
- `a34fd3a` `test(books): keep rejecting import bodies over 2 MB`
- `f251ba5` `style(books): list the length-limit import after the shared imports`
- `69e1c71` `feat(frontend): export and import the book list as CSV`
- `405806e` `fix(books): measure imported titles and authors the way POST /books does`
- `416b4ce` `test(api): cover CSV export and import in Bruno`
- `83c8c2d` `test(books): check the CSV endpoints with a deleted user's token`
- commit dokumen ini

Team Lead memilih fitur no. 5 (ekspor/impor CSV) dan no. 8 (mode gelap) dari daftar usulan, lalu menyetujui desain ("Ya, jalankan"): buku yang sudah ada dilewati saat impor. Mode gelap dikerjakan sesudahnya di branch terpisah.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| CSV dibuat dan dibaca di backend; frontend hanya mengunduh file dan mengirim isinya | Aturan validasi cukup di satu tempat dan sama dengan `POST /books`; Bruno dan klien lain memakai endpoint yang sama |
| Isi file dikirim sebagai `{ csv }` (JSON), bukan upload multipart | Tanpa dependensi upload baru; `ValidationPipe` yang sama memeriksa body |
| Pembaca dan penulis CSV ditulis sendiri (RFC 4180) tanpa library | Kebutuhannya sempit (pemisah, kutip, baris baru di dalam field), dan dependensi baru dibatasi |
| Pemisah `,` atau `;` dideteksi dari baris judul kolom | Excel dengan format regional Indonesia menyimpan CSV dengan `;` |
| Ekspor: UTF-8 dengan BOM, koma, CRLF, buku paling lama dulu | BOM agar Excel membaca huruf beraksen; urutan lama ke baru agar impor ulang mempertahankan urutan koleksi |
| Judul atau penulis berawalan `=`, `+`, `-`, `@` diberi `'` saat ekspor dan dikembalikan saat impor | Mencegah CSV/formula injection saat file dibuka di spreadsheet, tanpa mengubah data saat bolak-balik |
| Impor semua-atau-tidak-sama-sekali, dengan pesan per nomor baris (maks. 10) | Tidak ada impor setengah jalan; nomor baris sama dengan nomor di spreadsheet |
| Buku dengan judul + penulis sama (tidak peka huruf besar/kecil) dilewati, bukan error | Keputusan Team Lead; impor ulang file sendiri aman |
| `createdAt` buku impor = waktu mulai + posisi baris (milidetik) | Semua buku dibuat dalam satu `createMany`, tetapi urutan "Terbaru" tetap mengikuti urutan file |
| Batas body JSON 2 MB (bawaan 100 KB); `csv` maks. 1.000.000 karakter dan 500 buku | 500 buku berjudul panjang (±170 KB) ditolak 413 oleh batas bawaan; 2 MB memberi ruang untuk escape JSON |
| Frontend memeriksa file dulu (`.csv`, tidak kosong, maks. 1 MB) dan membacanya sebagai UTF-8, atau Windows-1252 bila bukan UTF-8 yang valid | Pesan langsung tanpa request; huruf beraksen di file CSV lama dari Excel tidak rusak |
| Unduhan bernama `koleksi-buku-YYYY-MM-DD.csv` (tanggal lokal), diambil lewat `fetch` dengan token | Cadangan mudah dibedakan; token tidak pernah ditaruh di URL |
| Pesan sukses memakai komponen bersama `SuccessAlert` (juga di halaman detail buku) | Gaya pesan sukses cukup ditulis di satu tempat |

Temuan saat menulis dokumen: impor semula menghitung panjang judul per *code point*, sedangkan class-validator di `POST /books` tidak menghitung penanda variasi emoji (U+FE0F). Judul sepanjang batas yang diakhiri emoji seperti ❤️ bisa disimpan lewat form, tetapi ditolak saat file ekspornya diimpor ulang. Impor kini memakai fungsi `maxLength` yang sama dari class-validator (tes ditulis dan dilihat gagal lebih dulu, `405806e`).

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu: unit backend (modul CSV belum ada), e2e 9 dari 10 tes baru gagal (tes `GET /books/export` tanpa token sudah lolos karena path itu tertangkap route `/books/:id` yang juga dijaga JWT), unit frontend 4 tes klien API gagal dan file tes helper CSV gagal dimuat. Tes body di atas 2 MB dibuktikan bisa gagal dengan menaikkan batas sementara ke 3 MB (hasilnya 400, bukan 413).

| Pemeriksaan | Hasil |
|---|---|
| Backend unit | ✅ 116/116 (30 baru: 17 pembaca/penulis CSV, 13 pemetaan kolom, validasi baris, duplikat, dan panjang sama dengan DTO) |
| Backend e2e | ✅ 77/77 (13 baru: ekspor (header, BOM, urutan, formula, kutip), ekspor akun lain hanya judul kolom, impor titik koma dengan baris berulang, impor ulang, impor file ekspor ke akun lain dengan urutan sama, baris salah tanpa ada yang tersimpan, 500 buku, body > 2 MB → 413, body tanpa `csv`, tanpa token ×2, token user terhapus ×2) |
| Backend lint, typecheck, format, build | ✅ |
| Frontend unit | ✅ 84/84 (15 baru: klien API ekspor, impor, error baris, 413; nama file, pemeriksaan file, pembacaan UTF-8 dan Windows-1252, ringkasan) |
| Frontend lint, typecheck, build | ✅ |
| Bruno lengkap | ✅ 113 request, 183/183 tes (folder baru `08 CSV`: 13 request, 24 tes, juga lolos dijalankan sendiri) |

Uji browser (build produksi frontend terhadap backend dan database lokal, akun uji yang sama dengan entri sebelumnya). Untuk memeriksa isi unduhan, `HTMLAnchorElement.prototype.click` dibungkus sementara di halaman agar blob bisa dibaca; halaman dimuat ulang sesudahnya.

| Alur | Hasil |
|---|---|
| Tampilan | Tombol "Ekspor CSV" dan "Impor CSV" di samping "Tambah buku" |
| Ekspor (12 buku) | File `koleksi-buku-2026-12-19.csv`, diawali BOM `EF BB BF`, judul kolom benar, 12 baris mulai dari buku paling lama, diakhiri CRLF; tautan sementara dibuang dan tombol aktif kembali |
| Impor CSV Excel lama (Windows-1252, titik koma, kolom tambahan "Catatan") | "3 buku ditambahkan."; daftar menjadi 15 buku; "Café Society — Zoë Heller" tanpa karakter rusak; penulis berkutip "Hirata, Andrea" utuh; kategori `fiction` menjadi Fiction; baris terakhir file ada di urutan teratas |
| Impor ulang file yang sama | "Tidak ada buku baru; 3 dilewati karena sudah ada."; tetap 15 buku |
| Impor file dengan baris salah | "Baris 3: Judul wajib diisi" dan "Baris 3: Kategori "Novel" tidak dikenal (…)"; tetap 15 buku, baris 2 yang benar pun tidak disimpan |
| File `.txt` | "Pilih file berformat .csv." tanpa request ke server |
| Ekspor ulang | 15 baris; judul `=SUM(A1)` ditulis `'=SUM(A1)`; `"Hirata, Andrea"` dikutip; huruf beraksen utuh |
| Konsol browser | Hanya respons 400 dari uji baris salah (disengaja) |

Uji browser menambah 3 buku ke akun `verify.1797670291@example.com` (kini 15 buku). Tiga run Bruno (koleksi lengkap dua kali dan folder `08 CSV` sekali) membuat user uji baru (`csv.*@example.com`, `csv.copy.*@example.com`, dan user folder lain) beserta bukunya. User e2e dihapus oleh tes itu sendiri. Data dibiarkan sesuai kebijakan data uji.

### Dokumen yang disesuaikan

`PRD.md` v1.8 (FR-16, FR-17, §8.1, §8.2, §9, §11, §12); `API-CONTRACT.md` (§1.2 batas body, §1.5 status 413, §4.9 ekspor, §4.10 impor, error Books menjadi §4.11, jumlah tes, riwayat); `README.md`; `backend/README.md` (endpoint, jumlah tes, Bruno, struktur, keamanan; jumlah request register koleksi Bruno diperbaiki dari 12 menjadi 15); `frontend/README.md` (bagian Ekspor dan impor CSV, struktur, aturan, pengujian); `JOBDESK-PANJI.md` v1.13; dokumen ini.

---

## 2026-12-19 — Fitur: Mode Gelap (PRD v1.9)

**Pelaksana:** Panji
**Branch:** `feature/dark-mode` (dari `feature/book-csv` `98a712c`)
**PR:** #47 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/47), base `feature/book-csv` — menunggu review, di-merge setelah PR #46. CI hanya berjalan untuk PR ke `main`, jadi baru berjalan setelah base pindah ke `main`
**Commit:**
- `0f3aad3` `feat(frontend): add light, dark, and system themes`
- commit dokumen ini

Fitur no. 8 dari daftar usulan, disetujui bersama ekspor/impor CSV: pengguna memilih tema Terang, Gelap, atau Ikuti sistem.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| Warna memakai token semantik di `app/globals.css` (`page`, `surface`, `ink`, `line`, `accent`, `danger`, `success`, `warning`, dan variannya), yang nilainya ditimpa di bawah `[data-theme="dark"]` | Komponen tidak perlu tahu tema yang aktif; warna gelap diatur di satu tempat. Nilai terang sama persis dengan kelas lama, jadi tampilan terang tidak berubah |
| Tema dipasang sebagai atribut `data-theme` pada `<html>`, bukan kelas | `className` pada `<html>` dikelola React (font), sehingga atribut terpisah tidak bentrok |
| Skrip kecil di `<head>` memasang tema sebelum halaman tampil, dengan `suppressHydrationWarning` pada `<html>` | Mengikuti panduan Next.js 16 "Preventing flash before hydration": tema tersimpan terpasang sebelum paint pertama, tanpa kilatan tema terang |
| `ThemeSync` di root layout memasang ulang tema lewat `useLayoutEffect` | Menangani perubahan pilihan, tab lain, perubahan tema perangkat saat "Ikuti sistem", dan remount Strict Mode di `next dev` yang menghapus atribut `<html>` |
| Pilihan dibaca lewat `useSyncExternalStore`, dengan pola yang sama seperti token login | Tidak ada hydration mismatch: saat render server pilihan dianggap belum terbaca |
| Logika tema dibagi menjadi `lib/theme.ts` (murni, diimpor root layout yang berupa Server Component) dan `lib/themePreference.ts` (klien) | Root layout tidak mengimpor hook klien |
| Tiga tombol (Terang, Gelap, Ikuti sistem) dengan `aria-pressed`, ikon SVG inline, dan teks untuk pembaca layar; ada di header serta di bawah kartu Masuk/Daftar | Ringkas, jelas bagi pembaca layar, tanpa pustaka ikon baru |
| Bawaan "Ikuti sistem"; memilihnya menghapus kunci `theme` dari `localStorage` | Pengguna baru langsung mendapat tema perangkatnya |
| `color-scheme: dark` pada tema gelap | Dropdown, scrollbar, dan kontrol bawaan browser ikut gelap |
| Celah cincin fokus tombol memakai warna permukaan (`focus:ring-offset-surface`) | Celah putih bawaan Tailwind tampak salah di tema gelap |
| Tema gelap: teks utama gray-100, teks redup gray-400, tautan blue-400, di atas permukaan gray-900 dan halaman gray-950 | Kontras teks kecil tetap di atas 4.5:1 |

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu: dua file tes baru gagal dimuat karena modul tema belum ada.

| Pemeriksaan | Hasil |
|---|---|
| Frontend unit | ✅ 112/112 (28 baru: membaca pilihan, menentukan tema, skrip `<head>` sama dengan `resolveTheme` untuk setiap kombinasi termasuk `localStorage` yang diblokir, urutan pilihan, serta membaca, menyimpan, dan memasang tema) |
| Frontend lint, typecheck, build | ✅ |
| CSS hasil build | ✅ Variabel palet yang hanya dirujuk tema gelap (mis. `--color-gray-950`, `--color-blue-950`, `--color-red-950`) ikut dikeluarkan; aturan `[data-theme=dark]` dan semua utilitas token ada |
| Penggantian kelas | ✅ 99 kelas warna di 18 file diganti token sesuai inventaris; yang tersisa hanya `text-white` pada tombol berwarna, yang memang putih di kedua tema |

Uji browser (build produksi terhadap backend dan database lokal, akun uji yang sama; tema perangkat diemulasikan):

| Alur | Hasil |
|---|---|
| Perangkat terang, "Ikuti sistem" | Tampilan sama dengan sebelum perubahan; `data-theme="light"`; tombol "Ikuti tema sistem" aktif |
| Pilih Gelap | Seluruh halaman langsung gelap; tautan biru muda; menu aktif, tabel, input, dan dropdown bawaan ikut gelap |
| Muat ulang `/dashboard` | `data-theme="dark"` dari pilihan tersimpan; skrip tema adalah skrip inline pertama di `<head>`; tidak ada error hidrasi |
| Dashboard, detail buku (form, tombol simpan dan hapus), halaman 404 | Terbaca jelas di tema gelap |
| Pesan error dan sukses impor CSV | Merah dan hijau gelap dengan teks terang |
| Cincin fokus tombol | Celah gelap (`lab(8.1 …)`, warna permukaan) dan cincin biru muda |
| "Ikuti sistem", lalu tema perangkat diubah ke gelap | Berganti ke gelap tanpa muat ulang |
| Halaman Masuk (`?reason=expired`) | Kartu, pesan kuning, dan pemilih tema di bawah kartu; pilihan Terang mengalahkan perangkat yang gelap |
| `next dev` | Pilihan Terang tetap terpasang setelah hidrasi dan remount Strict Mode; tidak ada peringatan hidrasi |

Tidak ada data yang berubah: dua impor CSV pada uji ini ditolak atau seluruhnya dilewati. Untuk membuka halaman Masuk, token sesi uji dipindah sementara ke kunci cadangan di `localStorage` lalu dikembalikan; pilihan tema dikembalikan ke "Ikuti sistem".

### Dokumen yang disesuaikan

`PRD.md` v1.9 (§4.5 FR-18, §12, §15); `README.md`; `frontend/README.md` (bagian Tema, struktur, aturan warna, pengujian); dokumen ini. `API-CONTRACT.md` hanya menaikkan status cakupannya ke PRD v1.9 karena tidak ada perubahan endpoint; `JOBDESK-PANJI.md` tidak berubah.

---

## 2026-12-23 — Membawa Ekspor/Impor CSV dan Mode Gelap ke `main` (PR #48)

**Pelaksana:** Panji
**Branch:** `feature/csv-and-themes` (dari `feature/book-csv` `3c53969`)
**PR:** #48 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/48), base `main` — ✅ merged 2026-12-23 (`7b7cc68`)

### Latar belakang

PR #45, #46, dan #47 di-merge berurutan dalam 19 detik. PR #46 dan #47 bertumpuk, dan saat di-merge base keduanya masih branch di bawahnya, sehingga isinya masuk ke branch itu, bukan ke `main`:

| PR | Isi | Di-merge (WIB) | Base saat di-merge | Merge commit |
|---|---|---|---|---|
| #45 | Audit, clean code, urutan dan pencarian penulis | 2026-12-19 23:59:59 | `main` | `34ba3c6` |
| #46 | Ekspor dan impor CSV | 2026-12-20 00:00:11 | `claude/perbaikan-peningkatan-2d23fa` | `1f498e3` |
| #47 | Mode gelap | 2026-12-20 00:00:18 | `feature/book-csv` | `3c53969` |

Akibatnya `main` hanya berisi PR #45, sedangkan semua fitur ada di `feature/book-csv`, 14 commit di depan `main`.

### Penyelesaian

Satu PR baru ke `main` dari branch `feature/csv-and-themes`, yang dibuat dari `feature/book-csv`. History tidak ditulis ulang, sehingga SHA commit CSV dan mode gelap yang dirujuk di dokumen ini tetap sama. Merge commit PR #46 (`1f498e3`) hanya ada di branch PR #45 dan tidak ikut masuk `main`.

### Pemeriksaan

| Pemeriksaan | Hasil |
|---|---|
| Isi branch dibandingkan dengan kode yang diuji pada 2026-12-19 (`1fd9731`) | ✅ Identik, 0 file berbeda |
| Merge ke `main` | ✅ Tanpa konflik; hasil merge sama persis dengan isi branch |
| Backend: lint, typecheck, format check, unit, build, e2e (dijalankan ulang) | ✅ unit 116/116, e2e 77/77 |
| Frontend: lint, typecheck, unit, build (dijalankan ulang) | ✅ unit 112/112 |
| CI | Berjalan otomatis di PR #48 karena base-nya `main`, termasuk e2e terhadap PostgreSQL 18 |

Bruno dan uji browser tidak diulang karena kodenya identik dengan yang diuji pada 2026-12-19 (lihat dua entri sebelumnya).

### Hasil

PR #48 di-merge 2026-12-23 15:36 WIB sebagai `7b7cc68`, setelah kedua job CI-nya lolos di commit terakhirnya (`4ac809d`).

| Pemeriksaan setelah merge | Hasil |
|---|---|
| Commit PR #45, #46, #47, dan #48 | ✅ Semua ada di `main` |
| Isi `main` dibandingkan dengan `4ac809d` yang lolos CI | ✅ Identik, 0 file berbeda |
| CI di `main` (`7b7cc68`) | ✅ Backend dan frontend lolos |
| PR lain yang masih terbuka | Tidak ada |

### Aturan PR bertumpuk mulai sekarang

- Paling sederhana: buat PR berikutnya setelah PR sebelumnya masuk `main`.
- Bila tetap bertumpuk, merge satu per satu dari bawah, dan pastikan base PR berikutnya sudah `main` sebelum me-merge-nya. GitHub memindahkan base secara otomatis bila branch yang baru di-merge dihapus lewat tombol "Delete branch"; bila branch itu dipertahankan, ubah base di halaman PR.
- CI hanya memeriksa PR yang base-nya `main`. Setelah base dipindah, CI berjalan pada push berikutnya, atau setelah PR ditutup lalu dibuka kembali.

### Dokumen yang disesuaikan

`RIWAYAT-COMMIT.md` (18 commit PR #45, kini 115 commit di `main`; awalan `build` dan `ci`); dokumen ini (Finalization, tabel branch, Pekerjaan Tersisa). Commit CSV dan mode gelap dicatat di `RIWAYAT-COMMIT.md` setelah PR #48 di-merge.

---

## 2026-12-23 — Security Review `main` dan Perbaikan Open Redirect di Halaman Masuk

**Pelaksana:** Panji
**Branch:** `fix/login-open-redirect` (dari `main` `6d01f7b`)
**PR:** #50 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/50), base `main` — ✅ merged 2026-12-23 (`236412e`); CI backend dan frontend lulus di PR dan di `main`
**Commit:**
- `164871e` `fix(frontend): keep the login redirect inside the app`
- `d8b0658` `docs: record the security review and the login redirect fix`
- `e617741` `docs: record PR #50`

### Security review (`/security-review`)

Cakupan: semua perubahan PR #45–#49 (`b9ef62d..6d01f7b`), ditinjau dengan membaca kode. **Hasil: 1 temuan MEDIUM, tidak ada temuan HIGH.**

| Area | Kesimpulan |
|---|---|
| Alamat tujuan setelah masuk (`next`) | ⚠️ **MEDIUM — open redirect (CWE-601)**; ditutup di branch ini |
| Ekspor, impor, dan query buku | Semua memakai `userId` dari token; file CSV tidak bisa menyisipkan `id` atau `userId` |
| Pencarian dan urutan | Tanpa query SQL mentah; `%`, `_`, dan `\` di-escape; nilai `sort` dibatasi daftar tetap |
| JWT | Hanya HS256, masa berlaku diperiksa, dan user dibaca ulang dari database di setiap request |
| Skrip tema di `<head>` | Hanya berisi konstanta, tanpa data pengguna |
| CORS, header, dan CI | Origin dicocokkan persis; header ekspor bernilai tetap; workflow CI hanya punya izin baca |

Catatan di bawah ambang (tidak dilaporkan sebagai kerentanan): pelindung formula CSV hanya memeriksa awal judul atau penulis. Nilai seperti `x;=1+1;y` masih bisa menjadi formula bila file ekspor dibuka di Excel yang memakai `;` sebagai pemisah. Dampaknya kecil karena pengguna lain tidak bisa menulis ke koleksi seseorang; korban harus mengimpor file penyerang lebih dulu. Dicatat di "Pekerjaan Tersisa".

### Penyebab

`safeNextPath` memeriksa `next` sebagai teks: ditolak bila diawali `//` atau `/\`. Browser membuang karakter tab dan baris baru sebelum membaca alamat, sehingga `/<tab>/situs-lain` lolos pemeriksaan tetapi dibuka sebagai `//situs-lain`, yaitu situs lain. Parameter `next` ditambahkan di PR #45.

Akibatnya tautan ke domain asli, mis. `/login?reason=expired&next=/%09/situs-lain/login`, bisa membawa pengguna yang baru masuk ke tiruan halaman Masuk. Token login tidak ikut terkirim.

### Perbaikan

| Keputusan | Alasan |
|---|---|
| `next` dibaca dengan parser URL browser, bukan dicocokkan sebagai teks | Yang diperiksa sama persis dengan yang akan dibuka |
| Ditolak bila origin-nya berubah | Menutup `//`, `/\`, dan semua varian tab atau baris baru sekaligus |
| Ditolak bila path hasil bacaannya diawali `//` | `/.//situs-lain` dirapikan parser menjadi `//situs-lain`, yang akan dibaca sebagai situs lain pada pembacaan berikutnya |
| Yang dikembalikan adalah hasil bacaannya, bukan teks aslinya | Tidak ada karakter tersembunyi yang diteruskan ke router |
| `URL.canParse` sebelum membaca | Alamat yang tidak bisa dibaca, mis. `//`, diabaikan dan tidak membuat halaman error; Next.js menyertakan polyfill-nya untuk browser lama |

Alamat yang ditolak diganti `/books`, sama seperti sebelumnya. `loginHref` dan alamat daftar buku terakhir memakai fungsi yang sama. Tidak ada tempat lain di frontend yang membuka alamat dari URL.

### Pengujian

Celah dibuktikan di browser lebih dulu, lalu tes ditulis dan dilihat gagal sebelum kode diubah: 8 dari 10 kasus baru gagal. Dua lainnya (`#daftar` tetap ikut, `//` ditolak) sudah lolos dan menjaga agar versi baru tidak menghilangkan bagian alamat atau membuat halaman error.

| Pemeriksaan | Hasil |
|---|---|
| Frontend unit | ✅ 122/122 (10 baru) |
| Uji mutasi `safeNextPath` | ✅ 7 dari 7 perubahan yang merusak fungsi ini (mis. menghapus pemeriksaan origin, path `//`, atau `canParse`) membuat tes gagal |
| Semua kombinasi 1–4 potongan (`/`, `\`, tab, baris baru, `.`, `..`, `%2e`, `%09`, spasi, NUL, `@`, `:`, `?`, `#`, huruf) di depan nama situs lain: 139.808 alamat, di Node dan Chrome 156 | ✅ Tidak ada yang keluar dari aplikasi; pemeriksaan lama meloloskan 2.118 |
| Frontend lint, `tsc`, build | ✅ |
| Backend | Tidak berubah, tidak diuji ulang |

Uji browser memakai build produksi frontend, backend dan database lokal, serta server lokal kedua (`127.0.0.1:3199`) sebagai pengganti situs lain:

| Alur | Sebelum | Sesudah |
|---|---|---|
| `/login?reason=expired&next=/%09/127.0.0.1:3199/login`, lalu masuk | ❌ Pindah ke situs lain | ✅ `/books` |
| Sudah masuk, `next` memakai `%0A`, `%0D`, atau `%09%5C` | ❌ Langsung pindah ke situs lain | ✅ `/books` |
| Sudah masuk, `next=/.//127.0.0.1:3199/…` | ⚠️ Halaman 404 aplikasi | ✅ `/books` |

Alur yang sah diuji sesudah perbaikan: `next=/books?status=READING` dan `next=/dashboard` membuka halaman itu; token yang dirusak di `/books?status=READING&sort=title` menampilkan pesan sesi berakhir, dan setelah masuk pengguna kembali ke daftar dengan filter dan urutan yang sama; tautan "← Kembali ke daftar buku" juga tetap membawa filter dan urutan.

Satu akun uji tanpa buku (`redirect.1798038422@example.com`) dibuat di database lokal dan dibiarkan sesuai kebijakan data uji.

### Dokumen yang disesuaikan

`frontend/README.md` (aturan `next`, jumlah tes, langkah uji manual); `RIWAYAT-COMMIT.md` (commit PR #49, kini 133 commit di `main`); dokumen ini. PRD, API Contract, dan jobdesk tidak berubah karena tidak ada perubahan fitur atau endpoint.

---

## 2026-12-24 — Fitur: Tanggal Baca dan Cetak Laporan Buku (PRD v1.10)

**Pelaksana:** Panji
**Branch:** `feature/reading-dates-and-print` (dari `main` `236412e`)
**PR:** #51 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/51), bersama kelola akun — ✅ merged 2026-12-24 (`a605005`); lihat entri "Penggabungan Tanggal Baca dan Kelola Akun dalam Satu PR"
**Commit:**
- `e9a380b` `feat(backend): record when a book was started and finished`
- `02e4b01` `feat(backend): filter, sort, and count books by finish date`
- `4bbea3f` `feat(backend): include reading dates in CSV export and import`
- `2c314c4` `feat(frontend): show, fill in, and edit reading dates`
- `21b9e9f` `feat(frontend): filter by finish year and show books finished this year`
- `6ea4a78` `feat(frontend): print the book list as an invoice-style report`
- `81aa32c` `test(api): cover reading dates in Bruno`
- `caa4ba2` `docs: record the merge of PR #50`
- `4a3c2a5` `docs: record reading dates and the printable report (PRD v1.10)`
- `a5aafac` `test: cover clearing dates, the 1900 limit, and undated finished books`
- `24cad0c` `docs: record the mutation check of the reading date rules`

Team Lead memilih fitur no. 1 (tanggal baca) dari daftar usulan dan meminta daftar buku bisa dicetak "layaknya invoice". Setelah melihat contohnya, Team Lead memilih versi **tanpa harga**: aplikasi tidak menyimpan harga, dan total di laporan adalah jumlah buku.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| Tanggal disimpan sebagai `DATE` dan dikirim sebagai `YYYY-MM-DD`, tanpa jam | "Selesai 20 Desember" harus tetap 20 Desember di zona waktu mana pun. Dengan waktu UTC, buku yang selesai dibaca pukul 06.00 WIB tercatat sehari lebih awal |
| Frontend yang mengirim tanggal hari ini, menurut jam pengguna. Server hanya menolak tanggal yang belum terjadi di mana pun (UTC+14) | Server tidak tahu zona waktu pengguna |
| Aturan status dan tanggal ada di satu berkas (`reading-progress.ts`), dipakai `POST`, `PATCH`, dan impor CSV | Satu sumber aturan, dengan pesan yang sama di semua jalur |
| `PATCH` memeriksa hasil akhirnya, lalu menulis status dan kedua tanggal bersamaan | Dua perubahan yang datang bersamaan tidak bisa meninggalkan kombinasi yang melanggar aturan |
| Mengembalikan status menghapus tanggal yang tidak lagi berlaku, setelah konfirmasi yang menyebut tanggalnya | Buku yang sedang dibaca tidak mungkin punya tanggal selesai, tetapi data tidak boleh hilang tanpa sepengetahuan pengguna |
| Buku baru dan buku impor tidak diisi tanggal otomatis | Buku itu bisa saja sudah lama selesai dibaca, dan "Selesai tahun ini" akan salah |
| Jumlah per tahun dihitung dari satu query `groupBy` yang sama dengan jumlah per status dan kategori | Tidak ada query tambahan, dan semua angka berasal dari saat yang sama |
| Tanggal bergaris miring di CSV hanya diterima bila artinya pasti; urutan hari-bulan dipelajari dari tanggal lain di file yang sama | Excel mengubah format tanggal saat menyimpan ulang CSV. `03/04/2026` bisa berarti 3 April atau 4 Maret, dan tebakan yang salah tidak akan terlihat |
| Laporan adalah halaman biasa (`/books/print`) yang dicetak lewat dialog browser, bukan PDF buatan server | Tanpa dependensi baru; printer dan "Simpan sebagai PDF" memakai jalan yang sama |
| Yang dicetak adalah daftar yang sedang ditampilkan, termasuk semua halamannya | Alamat laporan memakai parameter yang sama dengan Daftar Buku |
| Laporan memakai token warna `paper-*`, dan tema gelap hanya berlaku di `@media screen` | Kertas selalu putih |
| Nomor halaman memakai kotak margin CSS `@page` | Menggantikan alamat web dan jam yang biasanya ditambahkan browser. Browser yang belum mendukungnya tetap mencetak, tanpa nomor halaman |

Tidak ada dependensi baru.

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu di setiap tahap:

| Tahap | Gagal sebelum kode ditulis |
|---|---|
| Aturan tanggal dan penyimpanan (backend) | 2 file unit test gagal dimuat (modul belum ada), 1 unit test service, dan semua 15 tes e2e baru |
| Filter tahun, urutan, jumlah per tahun (backend) | 11 unit test dan semua 8 tes e2e baru |
| Tanggal di CSV (backend) | 1 file unit test gagal dimuat, 6 unit test, dan 4 tes e2e CSV yang disesuaikan |
| Tanggal di form, daftar, dan detail (frontend) | 20 unit test dan 2 file yang gagal dimuat |
| Filter tahun dan urutan (frontend) | 20 unit test |
| Isi laporan dan pengambilan semua halaman (frontend) | 4 unit test dan 1 file yang gagal dimuat |

| Pemeriksaan | Hasil |
|---|---|
| Backend unit | ✅ 185/185 (69 baru) |
| Backend e2e | ✅ 100/100 (23 baru) |
| 15 tes e2e tanggal baca dengan server di zona waktu Los Angeles (UTC−8), UTC, dan Kiritimati (UTC+14) | ✅ 15/15 di ketiganya |
| Backend lint, typecheck, format, build | ✅ |
| Frontend unit | ✅ 179/179 (57 baru) |
| Frontend lint, typecheck, build | ✅ |
| Bruno lengkap | ✅ 130 request, 216/216 tes (folder baru `09 Reading Dates`: 17 request, 33 tes). Sebelum koleksi diperbarui, tepat enam tes lama gagal, semuanya karena bentuk data yang memang berubah |
| Uji mutasi: 47 aturan tanggal, filter tahun, CSV, dan laporan dirusak satu per satu | ✅ 42 tertangkap tes (38 unit, 4 e2e). Empat menunjukkan perilaku yang benar tetapi belum dijaga tes; ditambah 4 tes (`a5aafac`), masing-masing terbukti gagal saat aturannya dirusak. Satu setara dengan kode asli |
| Migration di database yang sudah berisi buku | ✅ Sebelum `npm run db:migrate`, `GET /books` menjawab 500; sesudahnya 200, dan buku lama utuh dengan kedua tanggal `null` |

Hasil cetak diperiksa sebagai PDF dari Microsoft Edge, di tema terang dan gelap:

| Isi | Hasil |
|---|---|
| 5 buku dan 11 buku | 1 halaman A4 |
| 230 buku | 13 halaman (12 berisi buku, yang terakhir hanya jumlahnya); nomor 1–230 masing-masing sekali dan berurutan; judul kolom berulang di setiap halaman yang berisi buku; tidak ada baris yang terpotong; judul panjang turun ke baris berikutnya; "Halaman x dari y" di kanan bawah |
| Tema gelap | Kertas tetap putih, hasilnya sama |

Uji browser (build produksi frontend, layar lebar dan ponsel, tema terang dan gelap):

| Alur | Hasil |
|---|---|
| Menandai "Selesai dibaca" dari Daftar Buku | Tanggal hari ini muncul di bawah status |
| Mengembalikan ke "Ingin dibaca" | Konfirmasi menyebut kedua tanggal; "Batal" tidak mengubah apa pun, "OK" menghapusnya |
| Form detail | Tanggal yang diketik tidak ditimpa saat status diganti bolak-balik; tanggal terbalik atau belum lengkap ditolak dengan pesan |
| Tambah buku berstatus "Selesai dibaca" | Tanggal tetap kosong sampai diisi sendiri |
| Dashboard → "Selesai tahun ini" | Membuka daftar buku tahun ini; jumlahnya sama |
| Cetak daftar yang difilter dan dicari | Laporan memuat keterangan filternya; dialog cetak terbuka sekali per klik; daftar kosong menonaktifkan tombol |
| Pencarian sepanjang 199 karakter | ❌ Nama pemilik terjepit → ✅ diperbaiki dengan dua kolom sama lebar (sudah termasuk di `6ea4a78`) |
| Sesi berakhir di halaman laporan | Setelah masuk lagi, pengguna kembali ke laporan yang sama |
| Ekspor 230 buku, lalu impor ke akun kosong | Semua data identik; impor ulang melewati semuanya; tanggal ala Excel (`1/17/2026`) terbaca benar; tanggal bermakna ganda ditolak beserta nomor barisnya |

Semua uji memakai database PostgreSQL sementara yang terpisah; database lokal tidak disentuh.

### Batasan

- Hasil cetak baru diperiksa di Microsoft Edge. Firefox dan Safari belum diuji.
- Pada laporan yang panjang, jumlah buku bisa tercetak sendirian di halaman terakhir. Memaksanya menempel ke tabel membuat Edge memotong blok jumlah itu di antara dua halaman.
- Laporan mengambil daftar 100 buku per permintaan. Bila koleksi berubah di tab lain tepat saat laporan dimuat, satu buku bisa tercetak dua kali atau terlewat; muat ulang halaman memperbaikinya.
- Kode ditinjau sendiri oleh pelaksana dan lewat `/security-review` tanpa temuan (lihat entri "Security Review PR #51"). Belum ada orang lain yang meninjaunya.

### Memperbarui versi yang sudah terpasang

Di `backend`: hentikan server, `npm install` (sekaligus membuat ulang Prisma Client), `npm run db:migrate`, lalu jalankan lagi. Data yang ada tidak hilang.

### Dokumen yang disesuaikan

`PRD.md` v1.10 (FR-11, FR-14, FR-15, §4.6 FR-19 dan FR-20, §6.2, §7, §8.2, §9–§12); `API-CONTRACT.md` (§1.2 format tanggal, §4.1–§4.4, §4.6, §4.8–§4.11, jumlah tes, riwayat); `README.md` (juga jumlah unit test frontend, yang masih tertulis 112); `backend/README.md` (cara memperbarui versi terpasang, endpoint, jumlah tes, struktur); `frontend/README.md` (bagian Tanggal baca dan Cetak laporan, halaman, struktur, aturan, pengujian); `JOBDESK-PANJI.md` v1.14; dokumen ini.

---

## 2026-12-24 — Fitur: Kelola Akun (PRD v1.11)

**Pelaksana:** Panji
**Branch:** `feature/account-management` (dari `main` `236412e`)
**PR:** #51 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/51), bersama tanggal baca — ✅ merged 2026-12-24 (`a605005`); lihat entri berikutnya
**Commit:**
- `dafa301` `feat(backend): let users rename, change password, and delete their account`
- `582ab95` `feat(frontend): add an account page for name, password, and deletion`
- `fb68336` `test(api): cover account management in the Bruno collection`
- `b8909ea` `test(backend): accept a new password of exactly 72 bytes`

Team Lead memilih fitur no. 3 (kelola akun) dari daftar usulan dan meminta dikerjakan di branch sendiri.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| Ganti password mengakhiri semua sesi, termasuk yang sedang dipakai | Orang lain yang masih masuk di perangkat lain ikut keluar, dan aturannya sama untuk semua perangkat. Pengguna cukup masuk sekali lagi, yang sekaligus membuktikan password barunya benar |
| Token memuat `tokenVersion`, dan nilainya di database naik setiap password diganti | JWT tidak bisa ditarik satu per satu. Satu angka cukup untuk menolak semua token lama, tanpa menyimpan daftar token dan tanpa query tambahan, karena user memang sudah dibaca di setiap request (issue #15) |
| Token tanpa `tokenVersion`, dari versi sebelumnya, dianggap versi 0 | Pengguna yang sedang masuk saat pembaruan dipasang tidak ikut keluar |
| Password saat ini yang salah dijawab 400, bukan 401 | Frontend memperlakukan 401 sebagai sesi yang berakhir; salah ketik tidak boleh mengeluarkan pengguna |
| Ganti password dan hapus akun meminta password saat ini, dan dibatasi 5 kali per menit per IP | Token yang dicuri atau komputer yang ditinggal terbuka tidak cukup untuk mengambil alih atau menghapus akun, dan password tidak bisa ditebak berulang-ulang |
| Hapus akun langsung permanen, dengan password, konfirmasi, dan tombol ekspor di bagian yang sama | Masa tunggu membutuhkan penghapusan terjadwal dan cara membatalkannya. File CSV sudah cukup sebagai cadangan |
| `POST /auth/delete-account`, bukan `DELETE /auth/me` | Password dikirim di body, dan body pada `DELETE` tidak selalu diteruskan proxy atau library HTTP |
| Buku dihapus oleh relasi `onDelete: Cascade` yang sudah ada | Akun dan bukunya terhapus bersama dalam satu perintah, atau tidak sama sekali |
| Email tidak bisa diganti, dan "lupa password" tidak dibuat | Keduanya butuh layanan email untuk memastikan pemilik alamatnya |
| Data pengguna dibagikan layout lewat `CurrentUserContext` | Nama baru langsung tampil di header tanpa memuat ulang |

Tidak ada dependensi baru.

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu:

| Tahap | Gagal sebelum kode ditulis |
|---|---|
| Backend | 7 unit test, 1 file unit test yang gagal dimuat (modul belum ada), dan semua 21 tes e2e baru |
| Frontend | semua 26 unit test baru |

| Pemeriksaan | Hasil |
|---|---|
| Backend unit | ✅ 130/130 (14 baru) |
| Backend e2e | ✅ 98/98 (21 baru) |
| Backend lint, typecheck, format, build | ✅ |
| Frontend unit | ✅ 148/148 (26 baru) |
| Frontend lint, typecheck, build | ✅ |
| Bruno lengkap | ✅ 133 request, 212/212 tes (folder baru `10 Account`: 20 request, 29 tes) |
| Uji mutasi: 39 aturan akun, token, password, dan validasi form dirusak satu per satu | ✅ Semua tertangkap tes (33 unit, 6 e2e). Satu di antaranya, password baru tepat 72 byte, semula belum dijaga tes; tesnya ditambahkan (`b8909ea`) |

Uji browser (build produksi frontend):

| Alur | Hasil |
|---|---|
| Ganti nama | Nama di header berubah tanpa memuat ulang |
| Password saat ini salah, atau ulangan password baru berbeda | Pesan yang sesuai; pengguna tetap masuk |
| Ganti password | Dibawa ke halaman Masuk dengan pemberitahuan. Tab lain ikut keluar; perangkat lain keluar pada permintaan berikutnya dengan pesan "Sesi Anda telah berakhir" |
| Hapus akun | "Batal" tidak menghapus apa pun; setelah dihapus, halaman Masuk menampilkan pemberitahuannya |
| Pengalihan setelah ganti password dan hapus akun, dengan jeda server 0, 200, dan 800 ms | 10 dari 10 percobaan sampai di halaman Masuk dengan pemberitahuan yang benar |
| Percobaan keenam dalam satu menit | "Terlalu banyak percobaan. Coba lagi dalam 60 detik." |
| `/login?reason=` dengan nilai yang tidak dikenal | Tidak menampilkan apa pun |
| Tema gelap dan layar 375 px | Terbaca, tanpa geser ke samping |

### Batasan

- Perangkat lain baru keluar saat mengirim permintaan berikutnya; server tidak memberi tahu browser yang sedang terbuka.
- Pengguna yang lupa password belum bisa memulihkan akunnya sendiri.
- Kode ditinjau sendiri oleh pelaksana dan lewat `/security-review` tanpa temuan (lihat entri "Security Review PR #51"). Belum ada orang lain yang meninjaunya.

---

## 2026-12-24 — Penggabungan Tanggal Baca dan Kelola Akun dalam Satu PR

**Pelaksana:** Panji
**Branch:** `feature/reading-dates-and-account` (dari `main` `236412e`)
**PR:** #51 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/51), base `main` — ✅ merged 2026-12-24 (`a605005`); CI backend dan frontend lulus di PR dan di `main`
**Commit:**
- `c8e985d` `Merge branch 'feature/reading-dates-and-print' into feature/reading-dates-and-account`
- `9576671` `Merge branch 'feature/account-management' into feature/reading-dates-and-account`
- `0454753` `refactor(frontend): read the report owner from the signed-in layout`
- `d09d5d0` `fix(frontend): wrap long names and book titles instead of widening the page`
- `65733bf` `docs: record account management and the combined branch (PRD v1.11)`
- `411c6e5` `docs: record PR #51`

Team Lead meminta beberapa fitur masuk lewat satu PR agar PR tidak menumpuk, sementara setiap fitur tetap dikerjakan di branch sendiri. Kedua branch digabung dengan merge commit, sehingga riwayat tetap menunjukkan commit mana milik fitur mana.

### Yang berubah saat digabung

| Perubahan | Alasan |
|---|---|
| Konflik di 4 file frontend (`app/(app)/layout.tsx`, `lib/api.ts`, `lib/api.test.ts`, `lib/validation.test.ts`) | Kedua fitur menambah baris di tempat yang sama. Tambahan dari kedua sisi dipertahankan |
| Laporan cetak membaca pemilik koleksi dari layout (`0454753`) | Nama baru langsung tampil di laporan, dan halaman itu mengirim satu permintaan profil, bukan dua |
| Nama dan judul yang panjang tanpa spasi dilipat (`d09d5d0`) | Ditemukan saat peninjauan akhir: di layar 375 px, nama 100 huruf menggeser semua halaman 983 px ke samping, dan judul 200 huruf menggeser halaman detail 2.492 px. Masalah ini sudah ada di `main`, tetapi fitur ganti nama membuatnya lebih mudah muncul. Sekarang 0 px di 375 px dan 1200 px |

### Pengujian hasil gabungan

| Pemeriksaan | Hasil |
|---|---|
| Backend unit dan e2e | ✅ 199/199 dan 121/121 |
| Frontend unit | ✅ 205/205 |
| Lint, typecheck, format, dan build backend; lint, typecheck, dan build frontend | ✅ |
| Bruno lengkap | ✅ 150 request, 245/245 tes |
| Memperbarui database dari `main` yang sudah berisi data | ✅ Sebelum `npm run db:migrate`, login, daftar akun, `GET /auth/me`, dan `GET /books` menjawab 500. Sesudahnya pengguna lama bisa masuk, token lama berlaku sampai password diganti, dan buku lama utuh |
| Database yang sudah punya migration kelola akun saja | ✅ Tetap menerima migration tanggal baca; `prisma migrate diff` tidak menemukan perbedaan |
| Kedua fitur bersama di browser | ✅ Nama baru tampil di laporan cetak; CSV dari halaman Akun memuat kolom tanggal; akun yang bukunya bertanggal bisa dihapus; tema gelap dan layar 375 px tanpa geser ke samping |

Semua uji memakai database PostgreSQL sementara yang terpisah; database lokal tidak disentuh.

### Membatalkan satu fitur saja

Tombol "Revert" di halaman PR membatalkan kedua fitur sekaligus. Untuk membatalkan satu fitur (sudah dicoba di salinan repository):

- **Kelola akun:** `git revert 0454753`, lalu `git revert -m 1 9576671`. Tidak ada konflik. Yang pertama wajib, karena laporan cetak memakai kode dari kelola akun.
- **Tanggal baca dan cetak laporan:** `git revert 0454753`, lalu `git revert -m 1 c8e985d`. Konflik di empat file yang sama dengan di atas harus diselesaikan sendiri.

Dokumen perlu disesuaikan sendiri di kedua kasus.

### Memperbarui versi yang sudah terpasang

Di `backend`: hentikan server, `npm install` (sekaligus membuat ulang Prisma Client), `npm run db:migrate`, lalu jalankan lagi. Data yang ada tidak hilang, dan pengguna yang sedang masuk tidak ikut keluar.

### Dokumen yang disesuaikan

`PRD.md` v1.11 (§4.7 FR-21 sampai FR-23, §6.1, §6.4, §7, §8.1, §8.2, §9–§12); `API-CONTRACT.md` (§1.3, §1.5, §2.3, §2.4, §2.5–§2.7 baru, jumlah tes, riwayat); `README.md`; `backend/README.md` (endpoint, rate limiting, keamanan, jumlah tes, akibat melewatkan migration); `frontend/README.md` (bagian Akun, halaman, struktur, aturan, pengujian); `JOBDESK-PANJI.md` v1.15; dokumen ini.

---

## 2026-12-24 — Security Review PR #51

**Pelaksana:** Panji
**Branch:** `feature/reading-dates-and-account` (`411c6e5`)
**PR:** #51 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/51) — ✅ merged 2026-12-24 (`a605005`)
**Commit:** `4495f38` `docs: record the security review of PR #51`

### Security review (`/security-review`)

Cakupan: semua perubahan PR #51 terhadap `main` (`236412e..411c6e5`). Kodenya dibaca, lalu backend-nya diserang di server sementara. **Hasil: tidak ada temuan HIGH maupun MEDIUM.**

| Area | Kesimpulan |
|---|---|
| Sesi setelah password diganti | Hash baru dan kenaikan `tokenVersion` ditulis dalam satu perintah, dan setiap endpoint yang dilindungi membaca versinya dari database |
| Masuk tepat saat password sedang diganti | Hash dan versi dibaca dalam satu query, sehingga token dari password lama selalu membawa versi lama dan ditolak |
| Kepemilikan akun dan buku | ID user selalu dari token, termasuk di filter tahun, statistik, ekspor, dan impor. Ganti password dan hapus akun meminta password saat ini |
| Masukan baru | `finishedYear` bilangan 1900–9999, `sort` dibatasi daftar tetap, tanggal harus benar-benar ada, dan field lain ditolak; tanpa SQL mentah |
| CSV dan laporan cetak | Kolom tanggal dibuat dari nilai `DATE`, sehingga tidak bisa memuat formula. Laporan hanya menampilkan teks lewat React |
| Halaman Masuk | `next` tetap melewati `safeNextPath`; `reason` hanya menerima tiga nilai tetap |
| Response dan log | Tidak memuat hash, `tokenVersion`, atau password yang dikirim |

### Percobaan serangan

Dijalankan terhadap build backend dengan database PostgreSQL sementara, yang sudah dihapus:

| Percobaan | Hasil |
|---|---|
| Token palsu: `alg: none`, kunci lain, HS384, HS512, isi diubah, kedaluwarsa | ✅ Semua 401 |
| Token lama, dan token dari versi aplikasi sebelumnya, setelah password diganti | ✅ 401 di semua 13 endpoint yang dilindungi |
| Masuk dengan password lama tepat saat password diganti | ✅ 30 token terbit, tidak ada yang bisa dipakai |
| Membaca, mengubah, dan menghapus buku pengguna lain, serta mencarinya lewat filter tahun, pencarian, statistik, dan ekspor | ✅ 404, dan tidak ada yang tampil |
| Field tambahan (`email`, `tokenVersion`, `passwordHash`, `userId`) dan objek sebagai pengganti teks | ✅ 11 permintaan ditolak 400 |
| Token akun yang sudah dihapus, setelah emailnya didaftarkan lagi | ✅ 401; akun barunya tanpa buku |

### Di bawah ambang

Bila dua permintaan ganti password datang bersamaan dan keduanya memuat password saat ini yang benar, keduanya dijawab berhasil dan yang berlaku adalah yang terakhir ditulis. Ini bukan celah: pengirimnya harus sudah tahu password saat ini, sehingga bisa menggantinya kapan saja. Dicatat di "Pekerjaan Tersisa" sebagai penguatan opsional.

### Batasan

- Isi `.env` yang sebenarnya (`JWT_SECRET`, `CORS_ORIGIN`, batas percobaan) serta proxy dan TLS di server sungguhan tidak diperiksa.
- Belum ada orang lain yang meninjau PR ini.

---

## 2026-12-25 — Memperbarui Paket Alat Pengembangan yang Ditandai `npm audit`

**Pelaksana:** Panji
**Branch:** `fix/npm-advisories` (dari `main` `a605005` ditambah dua commit dokumen, `9374269` dan `3f75485`)
**PR:** #52 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/52), base `main` — ✅ merged 2026-12-25 (`11dc49c`); CI backend dan frontend lulus di PR dan di `main`
**Commit:**
- `a122cb7` `build(deps): update dev tool packages flagged by npm audit`
- `c42acd8` `docs: record the npm advisory fixes`
- `cafd92c` `docs: record PR #52`

### Temuan

`npm audit` menandai 7 paket di backend (1 critical, 6 high) dan 2 di frontend (1 critical, 1 low). Sumbernya empat paket di bawah; `prisma`, `@prisma/config`, dan `@nestjs/cli` ikut ditandai karena membawanya.

| Paket | Dibawa oleh | Celah | Versi lama | Versi baru |
|---|---|---|---|---|
| `cross-spawn` | Prisma (backend), ESLint (frontend) | Penyisipan perintah di Windows (critical) | 7.0.6 | 7.1.2 |
| `effect` | Prisma | Teks tertentu membuat proses macet, ReDoS (high) | 3.20.0 | 3.22.6 |
| `mysql2` | Prisma | SQL injection pada mode MySQL `NO_BACKSLASH_ESCAPES` (high) | 3.24.4 | 3.27.0 |
| `minimatch` | NestJS CLI (backend), typescript-eslint (frontend) | Pola tertentu memperlambat proses (high, backend); opsi tertentu mengacaukan cache pencocokan (low, frontend) | 11.0.5 dan 11.0.9 | 11.0.15 |

Semuanya alat pengembangan. Dari 125 paket yang dimuat backend saat melayani request, tidak ada yang termasuk daftar ini, dan dependensi produksi frontend tidak ditandai sama sekali. Aplikasi yang berjalan tidak terpengaruh, sebelum maupun sesudah perubahan ini.

### Keputusan

| Keputusan | Alasan |
|---|---|
| `cross-spawn` dan `minimatch` frontend hanya diperbarui di lockfile | Versi barunya masih di dalam rentang yang diizinkan paket induknya |
| `overrides` di `backend/package.json` untuk `effect`, `minimatch`, dan `mysql2` | Prisma 7.10.1 (rilis 7.x terakhir) dan NestJS CLI mengunci versi persis. `npm audit fix` biasa menyisakan 4 temuan di backend, semuanya dari `effect` dan `mysql2` |
| Aturannya ditulis per versi mayor, mis. `effect@3` | Tidak pernah memaksa lintas mayor: saat dicoba dengan Prisma 8.0.1, `effect` 4 yang dibawanya tidak diganti. Aturan yang menyebut satu versi persis membuat `npm ci` gagal di npm 10 (bawaan Node 22), dan aturan yang menyebut versi `@nestjs/cli` atau `prisma` ditolak npm (`EOVERRIDE`) karena keduanya dependensi langsung |
| `@nestjs/cli` tetap 12.0.12 | Versi 12.1.0 sudah memuat `minimatch` yang diperbaiki, tetapi baru terbit 2026-12-22 dan banyak mengubah mode watch yang dipakai `npm run start:dev`. `npm audit fix` ikut menaikkannya, jadi tidak dipakai |
| Tanpa `npm audit fix --force` | Perintah itu menaikkan `prisma` ke 8.0.1 tetapi membiarkan `@prisma/client` di 7.10.1: perubahan besar yang belum diuji, dengan versi yang tidak sejalan |
| Hanya versi yang sudah terbit minimal 7 hari (`--min-release-age=7`) | Memberi waktu bila ada rilis yang ternyata bermasalah atau disusupi |

### Pengujian

Perilaku perintah Prisma dan build direkam sebelum dan sesudah perubahan di database sementara, lalu dibandingkan. Langkah CI dijalankan di salinan bersih dengan `npm ci` (Node 26, npm 12, Windows).

| Pemeriksaan | Hasil |
|---|---|
| `npm audit` | ✅ 0 celah di backend dan frontend |
| Isi lockfile | ✅ Hanya 7 paket berubah di backend (termasuk `named-placeholders` yang tidak dibutuhkan lagi) dan 3 di frontend; tanda tangan registry sah untuk 466 dan 401 paket |
| Perintah Prisma (`generate`, `validate`, `migrate status`, `deploy`, dan `diff`, `db seed` dua kali, serta delapan file konfigurasi benar dan salah) | ✅ Keluaran sama persis; Prisma Client hasil generate identik |
| `npm run build` backend | ✅ Isi `dist/` identik |
| `npm ci` di npm 10, 11, dan 12 | ✅ npm 12 dipasang sungguhan; npm 10 dan 11 dengan `--dry-run` |
| Menghapus satu baris `overrides`, untuk ketiganya | ✅ `npm audit` menandainya lagi, jadi setiap baris memang diperlukan |
| Lint, type check, format, dan build kedua aplikasi | ✅ |
| Unit test | ✅ Backend 199/199, frontend 205/205 |
| E2E | ✅ 121/121 |
| Bruno seluruh koleksi | ✅ 150 request, 245/245 tes; log server 0 error |
| `npm run start:dev` | ✅ Menyala, memulai ulang setelah file diubah, melaporkan error tipe, lalu pulih setelah diperbaiki |

Database uji harus memakai locale bahasa, mis. `en-US`. Di locale `C`, dua e2e test urutan A–Z gagal karena huruf besar diurutkan lebih dulu; perilaku ini sudah dijelaskan di API Contract.

### Batasan

- Pengujian di atas dijalankan di Windows. Di Linux, instalasi, lint, unit test, dan build kedua aplikasi serta type check, format, dan e2e backend diperiksa CI, dan semuanya lulus.
- `overrides` hanya diperlukan selama Prisma dan NestJS CLI masih mengunci versi lama; pengecekannya dicatat di "Pekerjaan Tersisa".

### Memperbarui versi yang sudah terpasang

Setelah `git pull`, jalankan `npm install` di `backend/` dan di `frontend/`. Tidak ada migration baru.

### Dokumen yang disesuaikan

`backend/README.md` (§2, memeriksa celah di dependensi) dan dokumen ini. PRD, API Contract, dan jobdesk tidak berubah karena tidak ada perubahan fitur atau endpoint; `RIWAYAT-COMMIT.md` hanya memuat commit yang sudah ada di `main`.

---

## 2026-12-25 — Fitur: Rating, Catatan, dan Data Terbitan (PRD v1.12)

**Pelaksana:** Panji
**Branch:** `feature/ratings-and-notes` (dari `main` `11dc49c` ditambah satu commit dokumen, `0f53e72`)
**PR:** #53 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/53), bersama dua fitur lainnya — ✅ merged 2026-12-28 (`212bc64`); lihat entri "Rating, Daftar Praktis, dan Ubah Banyak Buku dalam Satu PR"
**Commit:**
- `bcd66e4` `feat(backend): store a rating, notes, and publication details per book`
- `7a7136b` `feat(backend): include ratings, notes, and details in CSV export and import`
- `99e0dfb` `feat(frontend): record a rating, notes, and publication details`
- `b6a2c50` `feat(frontend): show ratings in the book list and report, and sort by them`
- `6603f22` `test(api): cover ratings, notes, and book details in Bruno`
- `c3475e3` `fix(backend): drop NUL characters that PostgreSQL cannot store`

Team Lead memilih fitur no. 2 ("Rating dan catatan") dari daftar usulan 2026-12-23: rating dan catatan pribadi per buku, ditambah tahun terbit, jumlah halaman, dan ISBN.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| Rating berupa bilangan bulat 1–5, dan buku tanpa rating bernilai `null`, bukan 0 | Buku yang belum dinilai tidak boleh terbaca sebagai buku yang jelek. Di urutan "Rating tertinggi", buku itu tampil paling akhir |
| Rating dan catatan boleh diisi di semua status, dan perubahan status tidak menghapusnya | Berbeda dari tanggal baca, keduanya tetap benar di status apa pun |
| ISBN disimpan sebagai teks tanpa tanda hubung, dalam bentuk yang diisi (10 atau 13 angka) | Nol di depan dan huruf `X` tidak hilang, dan angkanya sama dengan yang tercetak di buku |
| Angka kontrol ISBN diperiksa di form, API, dan impor | Satu angka yang salah ketik ketahuan saat itu juga |
| ISBN tidak harus unik | Satu judul bisa dimiliki dua kali. Duplikat saat impor tetap ditentukan oleh judul dan penulis |
| Tahun terbit dibatasi 1000 sampai tahun depan | Buku kadang dijual sebelum tahun terbitnya. "Tahun depan" dihitung dari zona waktu paling awal, sama seperti tanggal baca |
| File ekspor menulis ISBN dengan satu tanda hubung, dan catatan ikut diberi awalan `'` | Dicoba di Excel: ISBN-13 tanpa tanda hubung menjadi `9.78603E+12`, `0306406152` menjadi `306406152`, dan catatan yang diawali `-` menjadi `#NAME?`. Dengan tanda hubung dan awalan, semuanya utuh |
| Impor menolak ISBN yang sudah diubah Excel, dan menyebut cara menulisnya | Angka aslinya sudah hilang, sehingga tidak bisa ditebak |
| Impor tetap melewati buku yang sudah ada, walaupun rating atau catatannya berbeda | Menimpa catatan yang sudah ditulis berarti menghapus data tanpa peringatan |
| Batas nilai diperiksa di DTO dan impor, bukan dengan `CHECK` di database | Sama seperti batas panjang judul dan penulis |
| Rating di form adalah pilihan radio yang digambar sebagai bintang, dengan pilihan "Tanpa rating" | Bisa dipakai dengan keyboard dan pembaca layar tanpa kode tambahan |
| Pesan kesalahan dan "Perubahan disimpan" dipindah ke dekat tombol simpan | Dengan lima isian baru, form lebih panjang dari layar ponsel, sehingga pesan di atas form tidak terlihat |
| Catatan tidak ikut dicetak di laporan | Catatan bisa sepanjang 2000 karakter, dan sifatnya pribadi |
| Karakter NUL dibuang dari semua teks, bukan ditolak | Karakter ini tidak terlihat, sehingga pesan kesalahannya hanya membingungkan |

Tidak ada dependensi baru. Backend memeriksa ISBN dengan `isISBN` dari `class-validator`, yang sudah dipakai; frontend menghitung angka kontrolnya sendiri di `lib/isbn.ts`.

**Perubahan perilaku impor:** kolom `Catatan`, yang sebelumnya diabaikan, kini disimpan sebagai catatan buku.

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu:

| Tahap | Gagal sebelum kode ditulis |
|---|---|
| Penyimpanan, validasi, urutan, dan CSV (backend) | 9 unit test dan 2 file yang gagal dimuat (modul belum ada); 14 tes e2e (11 tes baru dan 3 pesan `sort` yang disesuaikan), dan grup CSV yang persiapannya gagal, sehingga 11 tesnya dilewati |
| Form, validasi, dan urutan (frontend) | 19 unit test dan 1 file yang gagal dimuat |
| Karakter NUL (backend) | 4 unit test dan 1 tes e2e (dijawab 500) |

| Pemeriksaan | Hasil |
|---|---|
| Backend unit | ✅ 263/263 (64 baru) |
| Backend e2e | ✅ 133/133 (12 baru) |
| Backend lint, typecheck, format, build | ✅ |
| Frontend unit | ✅ 248/248 (43 baru) |
| Frontend lint, typecheck, build | ✅ |
| Bruno lengkap | ✅ 165 request, 274/274 tes (folder baru `11 Book Details`: 15 request, 29 tes) |
| Uji mutasi: 16 aturan rating, ISBN, tahun terbit, CSV, form, dan karakter NUL dirusak satu per satu | ✅ Semuanya tertangkap unit test |
| Migration di database yang sudah berisi 60 buku | ✅ Semua kolom lama identik sebelum dan sesudahnya (SHA-256); kelima kolom baru `null`; `prisma migrate diff` tidak menemukan perbedaan |
| Ekspor, dibuka dan disimpan ulang oleh Excel, lalu diimpor ke akun lain | ✅ 5 buku identik: ISBN-10 dan ISBN-13, catatan beberapa baris, tanda kutip, huruf non-Latin, catatan mirip formula, dan tanggal |
| 19 masukan ekstrem langsung ke API (karakter NUL, emoji, HTML, boolean, array, angka sangat besar, angka Arab) | ❌ 4 dijawab 500, semuanya karena karakter NUL → ✅ diperbaiki (`c3475e3`), tidak ada lagi jawaban 500. Masalah ini sudah ada di `main` untuk judul, penulis, dan pencarian |

Uji browser (tema terang dan gelap, 1024 px dan 375 px; dua yang terakhir di build produksi):

| Alur | Hasil |
|---|---|
| Menambah buku | Bintang bisa dipilih dengan klik dan tombol panah, dengan tanda fokus yang terlihat; tiga kesalahan sekaligus tampil di dekat tombol simpan |
| Mengosongkan rating dan catatan di detail, 375 px | Hanya field yang berubah yang dikirim; "Perubahan disimpan" terlihat tanpa menggulir; halaman tidak bergeser ke samping |
| Urutan "Rating tertinggi" | Alamat `/books?sort=rating`; buku tanpa rating tampil "–" di akhir; di 375 px tabel bergeser di dalam kotaknya sendiri |
| Halaman Akun | Isian password, yang kini memakai komponen yang sama dengan form buku, tetap memiliki jenis, `autocomplete`, label, dan petunjuknya |
| Mengubah status dari Daftar Buku | Yang dikirim hanya status dan tanggal selesai; rating tetap 5 dari 5 |
| Catatan berisi `<img onerror=…>` dan 200 huruf tanpa spasi, 375 px | Tampil sebagai teks biasa dan tidak dijalankan; huruf yang panjang terlipat |

Hasil cetak diperiksa sebagai PDF dari Microsoft Edge dalam tema gelap: 61 buku di 4 halaman A4, latar putih, kolom Rating berisi `5/5` sampai `1/5` lalu "–", dan judul panjang turun ke baris berikutnya.

Semua uji memakai database PostgreSQL sementara yang terpisah; database lokal tidak disentuh.

### Batasan

- Rating dan catatan untuk buku yang sudah ada tidak bisa diisi sekaligus lewat CSV, karena impor melewati buku yang sama.
- File ekspor bisa melebihi batas impor 1 MB bila banyak catatannya panjang; bagi filenya sebelum diimpor lagi.
- ISBN hanya diperiksa bentuk dan angka kontrolnya, bukan apakah bukunya benar-benar ada.
- Belum ada filter dan rata-rata rating, serta pencarian berdasarkan catatan atau ISBN (PRD §4.8).
- Kode ditinjau sendiri oleh pelaksana. Belum ada orang lain yang meninjaunya, dan `/security-review` belum dijalankan.

### Memperbarui versi yang sudah terpasang

Di `backend`: hentikan server, `npm install` (sekaligus membuat ulang Prisma Client), `npm run db:migrate`, lalu jalankan lagi. Data yang ada tidak hilang.

### Dokumen yang disesuaikan

`PRD.md` v1.12 (FR-15, §4.6, §4.8 FR-24 dan FR-25, §6.2, §7, §8.1, §8.2, §11, §12); `API-CONTRACT.md` (§1.2, §4.1–§4.4, §4.6, §4.9, §4.10, jumlah tes, riwayat); `README.md`; `backend/README.md` (urutan, jumlah tes, struktur, keamanan CSV); `frontend/README.md` (bagian Rating, catatan, dan data terbitan, halaman, CSV, struktur, aturan, pengujian); `JOBDESK-PANJI.md` v1.16; dokumen ini.

---

## 2026-12-25 — Fitur: Daftar Lebih Praktis dan Peringatan Buku Ganda (PRD v1.13)

**Pelaksana:** Panji
**Branch:** `feature/practical-book-list` (dari `feature/ratings-and-notes` `23186f7`, sehingga satu PR memuat kedua fitur)
**PR:** #53 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/53), bersama dua fitur lainnya — ✅ merged 2026-12-28 (`212bc64`); lihat entri "Rating, Daftar Praktis, dan Ubah Banyak Buku dalam Satu PR"
**Commit:**
- `89ede84` `test(backend): share the helpers that add and list books`
- `00b6627` `feat(backend): filter books without a category or with the same title and author`
- `d7695f0` `feat(frontend): link dashboard numbers to the list and filter books without a category`
- `a26f747` `feat(frontend): choose how many books a page shows`
- `55d6161` `feat(frontend): warn before saving a book that is already in the collection`
- `fe2befb` `test(api): cover the uncategorized filter and same-book search in Bruno`

Team Lead memilih fitur no. 5 ("Daftar lebih praktis") dari daftar usulan 2026-12-23: angka dashboard yang bisa diklik, filter "Tanpa kategori", pilihan jumlah buku per halaman, dan peringatan buku ganda.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| Buku tanpa kategori diminta dengan `categoryId=none`, bukan parameter baru | Sebuah buku punya satu kategori atau tidak sama sekali, sehingga satu parameter cukup. `none` tidak mungkin tertukar dengan UUID |
| Buku dianggap sama bila judul dan penulisnya sama, tanpa membedakan huruf besar/kecil | Sama dengan aturan impor CSV, sehingga form dan impor tidak pernah berbeda pendapat |
| ISBN tidak dibandingkan | ISBN opsional, dan cetakan lain dari buku yang sama memiliki ISBN berbeda |
| Buku yang sama dicari dengan filter baru `title` dan `author`, bukan dengan `search` | `search` mencocokkan sebagian teks, sehingga "Dune" juga menemukan "Dune Messiah", dan buku yang dicari bisa berada di halaman lain |
| Aplikasi memperingatkan tetapi tidak melarang, dan API tetap menerimanya | Seseorang bisa memiliki dua buku yang sama, mis. dua edisi |
| Diperingatkan dua kali: di form saat mengetik, dan sebagai konfirmasi saat menyimpan | Yang pertama mencegah pengguna mengisi form panjang untuk buku yang sudah ada. Yang kedua menangkap simpan cepat dengan Enter |
| Tautan ke buku yang sudah ada terbuka di tab baru | Isian form tidak hilang |
| Saat mengubah buku, pemeriksaan hanya berjalan bila judul atau penulisnya diganti | Buku ganda yang memang disengaja tidak memicu pertanyaan setiap kali ratingnya diubah |
| Jumlah buku per halaman disimpan di browser, bukan di alamat atau di akun | Ini pilihan tampilan, seperti tema. Dengan begitu pilihannya juga berlaku saat daftar dibuka dari menu dan dashboard |
| Pilihannya 10, 25, 50, dan 100 | 100 adalah batas `limit` di API |
| Mengganti jumlah per halaman kembali ke halaman 1 | Nomor halaman yang lama menunjuk buku lain, atau sudah tidak ada |

Tidak ada endpoint, dependensi, atau migration baru.

### Masalah yang ditemukan saat pengujian

| Masalah | Perbaikan |
|---|---|
| Prisma mengubah `equals` yang tidak peka huruf besar/kecil menjadi `ILIKE` tanpa mengamankan `%` dan `_`, sehingga judul "100% Wolf" juga cocok dengan "100 Hari di Wolf" | Kedua karakter diamankan lebih dulu (`sameText` di `books.service.ts`); dijaga unit test, e2e, dan Bruno |
| Setelah jumlah buku per halaman dipilih dengan keyboard, fokusnya hilang, karena pilihan itu ikut diganti tulisan "Memuat…" | Jumlah buku dan pilihannya dipindah ke luar bagian yang dimuat ulang |

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu:

| Tahap | Gagal sebelum kode ditulis |
|---|---|
| Filter tanpa kategori, judul, dan penulis (backend) | 5 unit test dan 8 tes e2e |
| Alamat, keterangan laporan, API, jumlah per halaman, dan buku yang sama (frontend) | 3 unit test dan 2 file yang gagal dimuat (modul belum ada) |

| Pemeriksaan | Hasil |
|---|---|
| Backend unit | ✅ 274/274 (11 baru) |
| Backend e2e | ✅ 144/144 (11 baru) |
| Backend lint, typecheck, format, build | ✅ |
| Frontend unit | ✅ 271/271 (23 baru) |
| Frontend lint, typecheck, build | ✅ |
| Bruno lengkap | ✅ 179 request, 297/297 tes (folder baru `12 Uncategorized and Same Book`: 14 request, 23 tes) |
| Uji mutasi: 15 aturan filter, buku yang sama, dan jumlah per halaman dirusak satu per satu | ✅ Semuanya tertangkap unit test |

Uji browser dengan akun berisi 250 buku (tema terang dan gelap, 1280 px dan 375 px):

| Alur | Hasil |
|---|---|
| Kedua belas tautan di dashboard (5 angka dan 7 kategori, termasuk "Tanpa kategori") | Jumlah buku di daftarnya sama dengan angkanya, dan filternya sudah terpilih. Bisa dibuka dengan keyboard, dengan tanda fokus yang terlihat |
| "Tanpa kategori" dipilih di Daftar Buku, lalu "Hapus filter" | Hanya buku tanpa kategori yang tampil; urutan tetap setelah filter dihapus |
| Dari halaman 25 memilih 100 buku per halaman, dengan navigasi sengaja diperlambat | Satu permintaan (`limit=100`), lalu "Halaman 1 dari 3". Tanpa transisi React, sebagai pembanding, terkirim juga `page=25&limit=100` dan pengguna berakhir di halaman 3 |
| Muat ulang, menu, dashboard, dan tombol Back setelah memilih jumlah per halaman | Pilihannya tetap berlaku |
| Menambah buku yang sudah ada, dengan huruf besar/kecil berbeda | Peringatan muncul setengah detik setelah selesai mengetik, dengan satu permintaan, dan hilang begitu judulnya diganti |
| Menyimpan lalu "Batal"; kemudian menekan Enter sebelum peringatan sempat muncul | Yang pertama tidak menyimpan apa pun dan isian form tetap ada; yang kedua tetap meminta konfirmasi |
| Mengubah rating saja, huruf besar/kecil judul saja, lalu judul menjadi sama dengan buku lain | Dua yang pertama langsung tersimpan; yang ketiga memperingatkan dan meminta konfirmasi |
| Pemeriksaan gagal karena server tidak bisa dihubungi (disimulasikan) | "Tidak dapat terhubung ke server", dan buku tidak disimpan |
| Peringatan untuk judul 200 huruf tanpa spasi, 375 px, tema gelap | Judulnya terlipat; halaman tidak melebar |
| Laporan cetak dari daftar "Sedang dibaca" dan "Tanpa kategori" | Keterangan filternya benar, dan isinya hanya buku tanpa kategori |

Semua uji memakai database PostgreSQL sementara yang terpisah; database lokal tidak disentuh.

### Batasan

- Buku yang sama dengan ejaan berbeda, mis. "J.K. Rowling" dan "J. K. Rowling", tidak dikenali.
- Buku ganda yang sudah tersimpan tidak dicari atau digabungkan.
- Yang memperingatkan adalah aplikasi. Permintaan langsung ke API tetap bisa menyimpan buku yang sama.
- Jumlah buku per halaman tidak ikut ke perangkat lain.
- Kode ditinjau sendiri oleh pelaksana. Belum ada orang lain yang meninjaunya, dan `/security-review` belum dijalankan.

### Memperbarui versi yang sudah terpasang

Fitur ini tidak membawa migration atau paket baru. Karena branch-nya juga memuat PRD v1.12, langkahnya sama dengan entri sebelumnya: `npm install` dan `npm run db:migrate` di `backend`.

### Dokumen yang disesuaikan

`PRD.md` v1.13 (FR-11, FR-14, §4.9 FR-26 dan FR-27, §8.2, §9, §11, §12); `API-CONTRACT.md` (§4.4, §4.8, jumlah tes, riwayat); `README.md`; `backend/README.md` (parameter `GET /books`, jumlah tes); `frontend/README.md` (bagian Buku ganda dan Jumlah buku per halaman, halaman, struktur, aturan, pengujian); `JOBDESK-PANJI.md` v1.17; dokumen ini.

---

## 2026-12-25 — Fitur: Ubah dan Hapus Banyak Buku Sekaligus (PRD v1.14)

**Pelaksana:** Panji
**Branch:** `feature/bulk-book-changes` (dari `feature/practical-book-list` `1e34245`, sehingga satu PR memuat ketiga fitur)
**PR:** #53 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/53), bersama dua fitur lainnya — ✅ merged 2026-12-28 (`212bc64`); lihat entri "Rating, Daftar Praktis, dan Ubah Banyak Buku dalam Satu PR"
**Commit:**
- `f824547` `feat(backend): change or delete many books in one request`
- `0a7ef4b` `refactor(frontend): load the book list in its own hook`
- `b098fb7` `feat(frontend): change or delete many books at once`
- `5ed0904` `test(api): cover bulk changes in Bruno`

Team Lead memilih fitur no. 4 dari daftar usulan 2026-12-23. Masalahnya: impor bisa menambah 500 buku dalam satu langkah, tetapi mengubah atau menghapusnya harus satu per satu.

### Keputusan desain

| Keputusan | Alasan |
|---|---|
| Yang dikirim ke API adalah ID buku yang dipilih, bukan filternya | Hanya buku yang dipilih pengguna yang terkena. Dengan filter, buku yang baru ditambahkan di tab lain bisa ikut terhapus |
| Dua endpoint `POST`, bukan `DELETE` dengan body | Arti body pada `DELETE` tidak dibakukan, dan sebagian server atau proxy menolaknya (RFC 9110 §9.3.5) |
| Hanya status dan kategori yang bisa diubah sekaligus | Data lain (judul, penulis, rating, catatan, ISBN) hampir selalu berbeda di setiap buku |
| Tanggal baca **tidak** diisi otomatis, berbeda dengan mengubah satu buku | Banyak buku biasanya diubah sekaligus setelah impor, dan bisa sudah lama selesai dibaca. Tanggal hari ini akan membuat "Selesai tahun ini" keliru. Dialognya menyebutkan berapa buku yang tanggalnya tetap kosong |
| Buku yang tidak ada atau milik pengguna lain dilewati, bukan ditolak | Satu buku yang sudah dihapus di tab lain tidak menggagalkan ratusan lainnya. Keduanya dijawab sama, sehingga keberadaan buku pengguna lain tidak diketahui |
| Satu perintah SQL per permintaan | Berhasil seluruhnya atau tidak sama sekali, tanpa transaksi terpisah |
| Paling banyak 5.000 buku per permintaan | Sekitar 195 KB, jauh di bawah batas body 2 MB, dan di bawah 32.766 parameter per perintah yang dipakai Prisma, sehingga tetap satu perintah |
| Pilihan dikosongkan setiap kali daftarnya dimuat ulang | Buku yang tidak lagi terlihat tidak ikut terhapus tanpa disadari. Buku di halaman lain hanya ikut lewat "Pilih semua", yang menyebutkan jumlahnya |
| Konfirmasi hapus mengingatkan ekspor CSV; tidak ada "Urungkan" | Database tidak punya tempat sampah. File ekspor bisa diimpor kembali bila diperlukan |

Tidak ada dependensi atau migration baru. Pemuatan daftar buku dipindahkan dari halamannya ke `useBookList` dalam commit terpisah, sebelum fiturnya ditambahkan.

### Masalah yang ditemukan saat pengujian

| Masalah | Perbaikan |
|---|---|
| Pesan gagal dari aksi sebelumnya, mis. "Tidak dapat terhubung ke server", tetap tampil saat aksi lain dijalankan | Setiap aksi baru membersihkan pesan sebelumnya |
| Di baris terpilih, kontras bintang rating 2,94 (batasnya 3) dan tanda "–" 4,44 (batasnya 4,5) di tema terang | Warna latar baris terpilih dibuat lebih muda: menjadi 3,06 dan 4,62 |
| Di layar 375 px bilahnya menjadi dua baris setelah satu halaman dipilih, dan tombolnya menempel ke tepi bawah | Diberi jarak atas dan bawah |

### Pengujian

Tes ditulis dan dilihat gagal lebih dulu:

| Tahap | Gagal sebelum kode ditulis |
|---|---|
| Ubah dan hapus banyak buku (backend) | 9 unit test, serta file tes DTO dan e2e yang gagal dimuat (modul belum ada) |
| Pilihan buku, isian dialog, dan API (frontend) | 5 unit test dan 2 file yang gagal dimuat (modul belum ada) |

| Pemeriksaan | Hasil |
|---|---|
| Backend unit | ✅ 299/299 (25 baru) |
| Backend e2e | ✅ 163/163 (19 baru) |
| Backend lint, typecheck, format, build | ✅ |
| Frontend unit | ✅ 295/295 (24 baru) |
| Frontend lint, typecheck, build | ✅ |
| Bruno lengkap | ✅ 202 request, 336/336 tes (folder baru `13 Bulk Changes`: 23 request, 39 tes) |
| Uji mutasi: 29 aturan dirusak satu per satu (13 backend, 16 frontend) | ✅ Semuanya tertangkap tes |

Saat pertama kali dijalankan, dua tes urutan di `07 Sort and Search` gagal, karena database sementaranya dibuat dengan collation `C`. Dua tes e2e yang sama juga gagal di collation itu. Di database dengan collation `en-US` semuanya lolos; kebutuhan ini kini tertulis di `backend/README.md` §5.

Uji browser dengan akun berisi 250 buku (tema terang dan gelap, 1280 px dan 375 px):

| Alur | Hasil |
|---|---|
| Mencentang satu buku, beberapa buku, lalu satu halaman | Posisi tabel tidak bergeser saat kotak pertama dicentang, di kedua lebar layar. Kotak di judul kolom menunjukkan "sebagian" |
| "Pilih semua 250 buku", lalu melepas satu buku | 249 buku dipilih, dan buku yang dilepas tidak ikut berubah |
| Mencentang di tengah daftar panjang, lalu menghapus | Bilahnya menempel di atas layar, posisi gulir tetap, dan "3 buku dihapus." langsung terlihat |
| Dialog "Ubah 249 buku" ke "Sedang dibaca" | "Tanggal baca 83 buku akan dihapus…" dan "Tanggal mulai 249 buku tetap kosong…" |
| Menyimpan tanpa memilih status atau kategori | "Pilih status atau kategori yang baru.", tanpa permintaan ke server |
| "Batal" dan Esc di dialog | Pilihan buku tetap, dan fokus kembali ke tombol "Ubah". Saat sedang menyimpan, Esc pertama diabaikan; bila ditekan lagi, browser memaksa dialognya tertutup dan hasilnya tetap dilaporkan |
| Menghapus semua buku di halaman terakhir (halaman 25) | "Batal" tidak menghapus apa pun; "OK" membuka halaman 24 dengan pesan "10 buku dihapus." |
| Mengisi kategori semua buku "Tanpa kategori" hanya dengan keyboard | "49 buku diubah." tetap terlihat walaupun daftarnya menjadi kosong, dan fokus berada di pesan itu |
| Server tidak bisa dihubungi (disimulasikan) saat memilih semua, mengubah, dan menghapus | Pesannya tampil dan pilihannya tidak hilang |
| Berpindah halaman, mengganti filter atau jumlah per halaman, dan tombol Back | Pilihan kosong |
| Mengganti status satu buku yang sedang dipilih | Pilihannya tetap, dan dialog memakai tanggalnya yang baru |
| 4.900 buku | "Pilih semua" 0,85 detik, dan menyimpan perubahannya 0,2 detik. Di API, mengubah 5.000 buku membutuhkan 0,14 detik |
| 5.100 buku | "Maksimal 5000 buku sekaligus. Persempit dengan filter." |
| Impor CSV, laporan cetak, dan jumlah buku per halaman setelah pemuatan daftar dipindahkan | Tetap berjalan |
| Build produksi (`next build` dan `next start`): memilih 92 buku, melepas satu, mengubah 91, lalu menghapus satu | Berjalan. Isi database cocok, dan tidak ada tanggal yang terisi sendiri |

Semua uji memakai database PostgreSQL sementara yang terpisah; database lokal tidak disentuh.

### Batasan

- Buku yang dihapus tidak bisa dikembalikan, kecuali dengan mengimpor file CSV yang diekspor sebelumnya. Waktu ditambahkannya menjadi waktu impor.
- Tanggal baca, rating, catatan, dan data terbitan tidak bisa diubah sekaligus. Tanggal selesai buku lama diisi satu per satu, atau disertakan di file CSV saat bukunya diimpor.
- "Pilih semua" hanya untuk daftar yang berisi paling banyak 5.000 buku.
- Baru diuji di browser berbasis Chromium, belum di Firefox dan Safari.
- Kode ditinjau sendiri oleh pelaksana. Belum ada orang lain yang meninjaunya, dan `/security-review` belum dijalankan.

### Memperbarui versi yang sudah terpasang

Fitur ini tidak membawa migration atau paket baru. Karena branch-nya juga memuat PRD v1.12, langkahnya sama dengan entri PRD v1.12: `npm install` dan `npm run db:migrate` di `backend`.

### Dokumen yang disesuaikan

`PRD.md` v1.14 (§4.6, §4.10 FR-28 dan FR-29, §8.2, §9, §11, §12); `API-CONTRACT.md` (§4.11 dan §4.12, error Books menjadi §4.13, jumlah tes, riwayat); `README.md`; `backend/README.md` (endpoint, jumlah tes, collation database untuk tes); `frontend/README.md` (bagian Ubah dan hapus banyak buku, halaman, struktur, aturan, pengujian); `JOBDESK-PANJI.md` v1.18; dokumen ini.

---

## 2026-12-28 — Rating, Daftar Praktis, dan Ubah Banyak Buku dalam Satu PR

**Pelaksana:** Panji
**Branch:** `feature/demo-ready` (dari `feature/bulk-book-changes` `3aa7d6c`)
**PR:** #53 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/53), base `main` — ✅ merged 2026-12-28 (`212bc64`); CI backend dan frontend lulus di PR dan di `main`
**Commit:** commit di ketiga entri sebelumnya, commit dokumennya (`23186f7`, `1e34245`, `3aa7d6c`), catatan merge PR #52 (`0f53e72`), dan commit dokumen untuk entri ini (`09d6973`)

Team Lead meminta pekerjaan yang sudah selesai dibawa ke `main`. Ketiga fitur dibuat bertumpuk (setiap branch dari branch sebelumnya), sehingga satu PR memuat semuanya. Nama branch-nya berasal dari fitur berikutnya, "Siap demo", yang belum dikerjakan; tidak ada kodenya di PR ini.

### Pengujian ulang sebelum PR

| Pemeriksaan | Hasil |
|---|---|
| Backend unit dan e2e | ✅ 299/299 dan 163/163 |
| Frontend unit | ✅ 295/295 |
| Lint, typecheck, format, dan build backend; lint, typecheck, dan build frontend | ✅ |
| Bruno lengkap | ✅ 202 request, 336/336 tes |
| Kode ubah dan hapus banyak buku dibaca ulang | ✅ Setiap perintah dibatasi ke buku milik pengguna yang masuk |
| Server baru dengan database yang belum menerima migration `20261225055800_add_book_details` | Daftar akun, login, statistik, dan kategori tetap berjalan; `GET /books` dan `POST /books` menjawab 500 |

Semua uji memakai database PostgreSQL sementara yang terpisah; database lokal tidak disentuh. `/security-review` belum dijalankan untuk ketiga fitur ini.

Salinan baru dari GitHub juga dijalankan dengan mengikuti README, dari `npm install` sampai `npm run start:dev` dan `npm run dev`: kedua aplikasi menyala, lalu daftar akun, login, menambah buku, dan mengubah banyak buku berjalan. Instalasi tidak mengubah satu file pun di repository.

### Membatalkan satu fitur saja

Tombol "Revert" di halaman PR membatalkan ketiga fitur sekaligus. Fitur terakhir, ubah dan hapus banyak buku, bisa dibatalkan sendiri dengan `git revert 5ed0904 b098fb7 0a7ef4b f824547`. Sudah dicoba di salinan repository: tidak ada konflik, dan kodenya kembali sama dengan sebelum fitur itu. Membatalkan dua fitur lainnya sendiri-sendiri belum dicoba. Dokumen perlu disesuaikan sendiri.

### Memperbarui versi yang sudah terpasang

Sama dengan entri PRD v1.12: di `backend`, hentikan server, `npm install`, `npm run db:migrate`, lalu jalankan lagi.

### Fitur berikutnya: Siap demo (belum dikerjakan)

Fitur no. 6 dari daftar usulan 2026-12-23: aplikasi berjalan dengan satu perintah, ditambah data contoh, karena pemasangan masih manual dan akun baru selalu kosong. Rancangan awal di bawah ini belum disetujui dan bisa diubah:

- `npm run db:demo` di `backend` membuat satu akun demo berisi sekitar 30–40 buku dari semua status dan kategori. Tanggal bacanya dihitung dari hari perintah itu dijalankan, sehingga "Selesai tahun ini" selalu terisi. Akun demo yang sudah ada dibiarkan, kecuali diminta membuat ulang.
- `compose.yaml` dan dua `Dockerfile` menjalankan database, migration, data contoh, backend, dan frontend sekaligus. Port hanya terbuka di komputer sendiri, dan tidak ada rahasia yang disimpan di repository.
- Satu perintah lain untuk komputer tanpa Docker.
- Job CI yang menyalakan susunan Docker itu lalu masuk dengan akun demo.

Usulan lain dari daftar yang sama dan belum dipilih: 7 isi otomatis dari ISBN dengan sampul, 8 catatan peminjaman (di luar scope PRD), 9 aplikasi online, dan 10 dokumentasi Swagger.

---

## 2026-12-29 — Aturan Kerja untuk Agen AI

**Pelaksana:** Panji
**Branch:** `docs/agent-rules` (dari `main` `212bc64`)
**PR:** #54 (https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/54), base `main` — di-merge setelah CI lulus (dokumen saja)

Team Lead akan menyerahkan pekerjaan berikutnya ke Antigravity. Kode dan cara pemasangannya sudah bisa diikuti dari repository, tetapi aturan kerja yang disepakati selama ini belum tertulis di satu tempat. Sekarang aturannya ada di `AGENTS.md` di akar repository.

### Keputusan

| Keputusan | Alasan |
|---|---|
| `AGENTS.md` di akar repository, bukan di `.agents/rules/` | Antigravity memuatnya di setiap percakapan tanpa pengaturan tambahan, dan agen lain juga mengenalnya ([dokumentasi Antigravity](https://antigravity.google/docs/rules/)) |
| Menyuruh agen membaca `backend/AGENTS.md` dan `frontend/AGENTS.md` | Antigravity tidak memuat aturan dari subfolder, padahal keduanya memperingatkan bahwa versi NestJS dan Next.js di sini berbeda dari yang biasa dikenal agen |
| `AGENTS.md` didahulukan daripada `MASTER-PROMPT.md` lokal | Dokumen itu dari 2026-11-15. Sesudahnya Team Lead meminta kode tanpa komentar dan pekerjaan yang tidak menunggu persetujuan di setiap langkah |
| Status pekerjaan tidak ditulis di `AGENTS.md`, hanya ditunjuk ke "Pekerjaan Tersisa" | Aturannya jarang berubah, sedangkan status berubah di setiap PR |
| Langkah membuat database terpisah ditulis di `backend/README.md` §5 | Tanpa itu, agen yang bekerja di folder utama akan menguji di database Team Lead |

### Pemeriksaan

| Pemeriksaan | Hasil |
|---|---|
| Semua berkas, folder, bagian README, dan perintah npm yang disebut `AGENTS.md` | ✅ Ada di repository |
| Ukuran `AGENTS.md` | ✅ Jauh di bawah batas Antigravity (24.000 byte per berkas) |
| Langkah database terpisah dijalankan di PowerShell, sampai e2e test | ✅ 163/163 |
| `DATABASE_URL` dari terminal dibandingkan dengan `.env` | ✅ Terminal didahulukan oleh e2e test, Prisma CLI, dan `npm run start:dev` |

Belum dicoba di Antigravity sendiri; cara pemuatannya diambil dari dokumentasi resminya.

---

## Pekerjaan Tersisa

Sumber utama pelacakan adalah **GitHub Issues** (https://github.com/DDDdonutss/LIBRARY_PERSONAL/issues); tabel ini merangkumnya.

| Pekerjaan | Issue | Pemilik | Status |
|---|---|---|---|
| ~~Hapus repository lama `PENYIMPAN_BUKU`, `PERSONAL_LIBRARY01`, `Personal_Library`~~ | #9 | Panji (Team Lead) | ✅ Sudah tidak ada; issue ditutup 2026-11-15 |
| ~~Perbarui `MASTER-PROMPT.md` §2.2 butir 5 (dashboard) — dokumen lokal, perlu izin Team Lead~~ | — | Panji (Team Lead) | ✅ Dicek 2026-11-17: isi lokal sudah menyatakan dashboard masuk scope sejak PRD v1.2 |
| ~~Keputusan ObserveModule (isu keamanan #8)~~ | #10 | Panji | ✅ Dihapus — PR #18, issue ditutup 2026-11-15 |
| ~~Konfirmasi daftar kategori final; apakah `GET /categories` perlu publik~~ | #11 | Tim | ✅ 6 kategori final, tetap wajib login — PR #19, issue ditutup 2026-11-15 |
| ~~Hapus baris `OBSERVE_*` dari `backend/.env` lokal (tidak lagi dipakai aplikasi)~~ | — | Panji (Team Lead) | ✅ Dicek 2026-11-17: tidak ada baris `OBSERVE_*` tersisa. Dashboard Observe sudah tanpa API key |
| ~~Frontend Next.js dan integrasi (termasuk logout = hapus token dan halaman dashboard dari `GET /books/stats`)~~ | #12, #29–#34 | Panji (Team Lead) | ✅ PR #35–#40, merged 2026-11-21 |
| ~~Tes otomatis dan job CI frontend~~ | #12 (opsional) | Panji (Team Lead) | ✅ 2026-12-19: Vitest (69 unit test) dan job CI frontend (lint, unit test, build); PR #45 |
| Keputusan telemetri anonim Next.js | — | Panji (Team Lead) | ⏳ Masih aktif saat `dev`/`build` lokal; job CI frontend memakai `NEXT_TELEMETRY_DISABLED=1`. Cara mematikan ada di `frontend/README.md` |
| ~~Review dan merge PR #45 (audit, clean code, serta fitur urutan dan pencarian penulis 2026-12-19)~~ | — | Panji (Team Lead) | ✅ Merged 2026-12-19 (`34ba3c6`); `RIWAYAT-COMMIT.md` diperbarui 2026-12-23 |
| ~~Review dan merge PR #46 (ekspor dan impor CSV, bertumpuk di atas PR #45)~~ | — | Panji (Team Lead) | ⚠️ Merged 2026-12-20 ke branch PR #45, bukan ke `main`; dibawa ke `main` lewat PR #48 |
| ~~Review dan merge PR #47 (mode gelap, bertumpuk di atas PR #46)~~ | — | Panji (Team Lead) | ⚠️ Merged 2026-12-20 ke `feature/book-csv`, bukan ke `main`; dibawa ke `main` lewat PR #48 |
| ~~Review dan merge PR #48 (ekspor dan impor CSV serta mode gelap ke `main`)~~ | — | Panji (Team Lead) | ✅ Merged 2026-12-23 (`7b7cc68`); commit-commitnya dicatat di `RIWAYAT-COMMIT.md` lewat PR #49 |
| ~~Review dan merge PR #50 (perbaikan open redirect di halaman Masuk)~~ | — | Panji (Team Lead) | ✅ Merged 2026-12-23 (`236412e`); commit-commitnya dicatat di `RIWAYAT-COMMIT.md` |
| ~~Review dan merge PR #51 (tanggal baca, cetak laporan, dan kelola akun; PRD v1.10 dan v1.11)~~ | — | Panji (Team Lead) | ✅ Merged 2026-12-24 (`a605005`); commit-commitnya dicatat di `RIWAYAT-COMMIT.md` |
| ~~Review dan merge PR #53 (rating, catatan, dan data terbitan; daftar lebih praktis dan peringatan buku ganda; ubah dan hapus banyak buku sekaligus; PRD v1.12–v1.14)~~ | — | Panji (Team Lead) | ✅ Merged 2026-12-28 (`212bc64`); commit-commitnya dicatat di `RIWAYAT-COMMIT.md` |
| Security review ketiga fitur PR #53 | — | Panji (Team Lead) | ⏳ Belum dijalankan |
| Catat merge PR #54 di `RIWAYAT-COMMIT.md` dan di tabel branch | — | Panji (Team Lead) | ⏳ Dibawa PR berikutnya |
| Siap demo: aplikasi berjalan dengan satu perintah, ditambah data contoh (fitur no. 6 dari daftar usulan 2026-12-23) | — | Panji (Team Lead) | ⏳ Belum dikerjakan; rancangan awalnya ada di entri 2026-12-28 |
| Hapus baris `overrides` di `backend/package.json` yang tidak diperlukan lagi setiap kali Prisma atau NestJS CLI dinaikkan (2026-12-25) | — | Panji (Team Lead) | ⏳ Cara memeriksanya ada di `backend/README.md` §2 |
| Opsional: uji hasil cetak laporan di Firefox dan Safari | — | Panji (Team Lead) | ⏳ Baru diuji di Microsoft Edge |
| Opsional: tolak ganti password bila password sudah berubah sejak diperiksa (security review 2026-12-24) | — | Panji (Team Lead) | ⏳ Bukan celah; hanya terasa bila dua permintaan datang bersamaan |
| Opsional: pelindung formula CSV untuk judul atau penulis yang memuat `;`, mis. `x;=1+1;y` (security review 2026-12-23) | — | Panji (Team Lead) | ⏳ Dampak kecil, hanya di Excel yang memakai `;` sebagai pemisah |
| ~~Hapus branch lama tanpa PR (`feature/frontend-integration`, `chore/format-prisma`)~~ | — | Panji (Team Lead) | ✅ Dihapus 2026-11-21; isinya sudah ada di `main`. `docs/demo-preparation` dipertahankan untuk #13 |
| Persiapan demo | #13 | Tim | ⏳ |
| ~~Hardening hasil audit kode 2026-11-17 (JWT expiry, `page`, search, error Prisma, trim email)~~ | #22 | Panji | ✅ PR #24, merged 2026-11-17. Item INFO opsional ditunda |
| ~~Perbaikan hasil review ulang PR #24 (log filter, offset `page`, trim email di service)~~ | — | Panji | ✅ PR #25, merged 2026-11-17 |
| ~~Rate limiting login/register (MEDIUM pada audit 2026-11-17)~~ | #14 | Panji | ✅ PR #26, merged 2026-11-17 |
| ~~Tolak token milik user yang sudah dihapus~~ | #15 | Panji | ✅ Opsi (a), PR #25, merged 2026-11-17 |
| ~~Rapikan format Prettier di `backend/src/prisma` (sudah ada sejak awal)~~ | #16 | Panji | ✅ PR #24, merged 2026-11-17 |
| ~~Unit test modul lain dan CI GitHub Actions~~ | #23 | Panji | ✅ PR #27, merged 2026-11-17 |
| ~~Opsional: izinkan browser membaca header `Retry-After` (CORS `exposedHeaders`)~~ | — | Panji | ✅ 2026-12-19: header terbaca browser; frontend menampilkan sisa detik |
| ~~Konfirmasi apakah issue #10 sengaja dibuka kembali~~ | #10 | Panji (Team Lead) | ✅ Disesuaikan dengan kondisi kode: checklist dicentang dan issue ditutup kembali 2026-11-17 |
| ~~Buat issue GitHub untuk pekerjaan terbuka~~ | #9–#16, #22–#23 | Panji | ✅ 2026-11-15; #22–#23 dari audit kode 2026-11-17 |
| ~~Konfirmasi mentor terkait pengecualian dashboard (PRD §10)~~ | — | Panji | ✅ Mentor meminta dashboard sederhana (2026-11-14); backend `GET /books/stats` selesai (`ed34f55`), tampilan dashboard masuk #12 |
| ~~Bug kecil: register dengan `name` berisi spasi saja lolos validasi~~ | — | Panji | ✅ Ditutup 2026-11-14 (`2d8c0a8`, PR #6) |
