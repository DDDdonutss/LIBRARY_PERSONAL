# Jobdesk Panji
# Backend, Database & Integration Developer

**Project:** Personal Library Management  
**Version:** 1.18  
**Status:** Final — Baseline Tanggung Jawab (v1.1–v1.18 menyinkronkan dengan hasil implementasi backend dan frontend; lihat Riwayat Revisi)  
**Role:** Team Lead, Backend Developer, Database Developer, Integration Developer

---

## 1. Role Overview

Panji bertanggung jawab terhadap pengembangan backend, database, autentikasi, API, dan integrasi sistem Personal Library Management.

Panji juga bertanggung jawab mengoordinasikan pekerjaan tim, memastikan implementasi mengikuti PRD, dan menjaga agar integrasi frontend dan backend berjalan sesuai kontrak API.

## 2. Main Responsibilities

### A. Backend Development
Mengembangkan backend menggunakan NestJS.

Tanggung jawab:
- Inisialisasi proyek NestJS.
- Mengatur struktur module.
- Membuat controller dan service.
- Membuat REST API.
- Mengimplementasikan DTO.
- Mengatur validasi request.
- Menangani error dan exception.
- Menjaga konsistensi respons API.

### B. Database Development
Mengelola PostgreSQL dan Prisma.

Tanggung jawab:
- Menyiapkan database PostgreSQL.
- Mengintegrasikan Prisma.
- Membuat Prisma schema.
- Membuat migration.
- Membuat seed kategori global.
- Mengatur relasi User, Book, dan Category.
- Memastikan integritas data.

### C. Authentication & Authorization
Mengimplementasikan sistem autentikasi.

Tanggung jawab:
- Register.
- Login.
- Password hashing.
- JWT generation.
- JWT strategy dan guard.
- Current user endpoint.
- Ganti nama, ganti password, dan hapus akun.
- Penolakan token lama setelah password diganti.
- Proteksi endpoint privat.
- Validasi kepemilikan data.

### D. Book Management API
Mengimplementasikan:
- Create Book.
- Get Books.
- Get Book Detail.
- Update Book.
- Delete Book.
- Ubah status dan kategori, atau hapus, banyak buku sekaligus.
- Search berdasarkan judul atau penulis.
- Filter status.
- Filter kategori, termasuk buku tanpa kategori.
- Filter judul dan penulis yang sama seluruhnya, untuk peringatan buku ganda.
- Filter tahun selesai dibaca.
- Pagination.
- Urutan daftar: terbaru, judul A–Z, penulis A–Z, terakhir selesai dibaca, rating tertinggi.
- Tanggal mulai dan selesai baca, sesuai status buku.
- Rating, catatan, tahun terbit, jumlah halaman, dan ISBN.
- Ekspor koleksi ke CSV dan impor buku dari CSV (buku yang sudah ada dilewati).
- Statistik koleksi (total, per status, per kategori, selesai per tahun) untuk dashboard.

### E. Category API
Mengimplementasikan:
- Endpoint `GET /categories`.
- Pengambilan kategori global.
- Validasi kategori saat buku dibuat atau diperbarui.
- Seed kategori awal.

### F. Integration
Bertanggung jawab menghubungkan backend dengan frontend yang dikerjakan X.

Tanggung jawab:
- Menyediakan API Contract.
- Menjelaskan request dan response.
- Menyediakan konfigurasi base URL.
- Menangani CORS.
- Membantu debugging integrasi.
- Memastikan API dapat digunakan frontend.

### G. Team Lead
- Membagi pekerjaan dan prioritas.
- Menjaga kesesuaian implementasi dengan PRD.
- Mengelola workflow GitHub.
- Melakukan review Pull Request.
- Mengidentifikasi hambatan teknis.
- Menjaga dokumentasi proyek.

## 3. Technology Stack

| Technology | Responsibility |
|---|---|
| NestJS | Backend framework |
| PostgreSQL | Relational database |
| Prisma | ORM |
| JWT | Authentication |
| class-validator | DTO validation |
| Bruno | API testing manual/CLI (`backend/bruno/`) |
| Vitest + supertest | E2E test otomatis (`backend/test/`) dan unit test (`backend/src/**/*.spec.ts`) |
| Git & GitHub | Version control (https://github.com/DDDdonutss/LIBRARY_PERSONAL) |

## 4. Database Design

### User
- id
- name
- email
- passwordHash
- tokenVersion
- createdAt
- updatedAt

### Book
- id
- title
- author
- status
- startedOn
- finishedOn
- rating
- notes
- publishedYear
- pageCount
- isbn
- userId
- categoryId
- createdAt
- updatedAt

### Category
- id
- name
- createdAt
- updatedAt

### Relationships
- User memiliki banyak Book.
- Book dimiliki satu User.
- Category dapat digunakan banyak Book.
- Book memiliki nol atau satu Category.

### Database Constraints
- Email unik.
- Nama kategori unik.
- UserId wajib.
- CategoryId nullable.
- StartedOn, finishedOn, rating, notes, publishedYear, pageCount, dan isbn nullable.
- Status menggunakan enum.
- Foreign key harus valid.

### Implementasi (Prisma schema)
- Semua ID bertipe UUID (`@db.Uuid`).
- Status default `WANT_TO_READ`.
- Hapus user → buku ikut terhapus (`onDelete: Cascade`); dipakai fitur hapus akun.
- `User.tokenVersion` (default 0) naik setiap password diganti. Token memuat nilainya, dan token dengan nilai lama ditolak.
- Hapus kategori → `categoryId` buku menjadi `null` (`onDelete: SetNull`).
- Index: `Book.userId`, `Book.categoryId`, dan `(userId, status)` untuk filter.
- Tanggal baca bertipe `DATE` (`@db.Date`): tanpa jam, sehingga tidak bergeser di zona waktu lain. Aturan status dan urutannya diperiksa di service (`reading-progress.ts`), bukan di database.
- `rating` dan `publishedYear` bertipe `SMALLINT`, `pageCount` bertipe `INTEGER`, sedangkan `notes` dan `isbn` bertipe `TEXT`. ISBN disimpan sebagai teks agar nol di depan dan huruf `X` tidak hilang. Batas nilainya diperiksa di DTO dan impor CSV, bukan di database.
- Migration: `20261113060551_init` (awal), `20261223165400_add_reading_dates` (dua kolom tanggal baca; buku lama mendapat `null`), `20261223180500_add_token_version` (kolom `tokenVersion`; user lama mendapat 0, sehingga token yang sudah ada tetap berlaku), dan `20261225055800_add_book_details` (rating, catatan, dan data terbitan; buku lama mendapat `null`).

## 5. Backend Functional Requirements

Base path: `/api/v1` (lokal: `http://localhost:3001/api/v1`).

| ID | Requirement | Endpoint | Status |
|---|---|---|---|
| BE-01 | Register | POST /api/v1/auth/register | ✅ |
| BE-02 | Login | POST /api/v1/auth/login | ✅ |
| BE-03 | Current User | GET /api/v1/auth/me | ✅ |
| BE-04 | Create Book | POST /api/v1/books | ✅ |
| BE-05 | Get Books | GET /api/v1/books | ✅ |
| BE-06 | Get Book Detail | GET /api/v1/books/:id | ✅ |
| BE-07 | Update Book | PATCH /api/v1/books/:id | ✅ |
| BE-08 | Delete Book | DELETE /api/v1/books/:id | ✅ |
| BE-09 | Get Categories | GET /api/v1/categories | ✅ |
| BE-10 | Book Statistics (dashboard) | GET /api/v1/books/stats | ✅ |
| BE-11 | Update Profile | PATCH /api/v1/auth/me | ✅ |
| BE-12 | Change Password | POST /api/v1/auth/change-password | ✅ |
| BE-13 | Delete Account | POST /api/v1/auth/delete-account | ✅ |
| BE-14 | Export CSV | GET /api/v1/books/export | ✅ |
| BE-15 | Import CSV | POST /api/v1/books/import | ✅ |
| BE-16 | Bulk Update Books | POST /api/v1/books/bulk-update | ✅ |
| BE-17 | Bulk Delete Books | POST /api/v1/books/bulk-delete | ✅ |

Semua endpoint buku memerlukan autentikasi. `GET /categories` juga memerlukan autentikasi (dikonfirmasi tim 2026-11-15, issue #11: kategori tidak dibutuhkan sebelum login). Daftar 6 kategori seed (Fiction, Science, Technology, History, Education, Other) bersifat final.

## 6. Security Requirements

### Authentication
- Gunakan JWT untuk autentikasi.
- Password harus di-hash.
- Jangan mengembalikan password atau passwordHash.
- Endpoint privat harus menggunakan JWT Guard.
- Token milik user yang sudah dihapus ditolak (401) di semua endpoint privat (issue #15).
- Token yang diterbitkan sebelum password terakhir diganti ditolak (401) di semua endpoint privat.
- Ganti password dan hapus akun wajib menyertakan password saat ini. Bila salah dijawab 400, bukan 401, agar frontend tidak menganggap sesinya berakhir.
- Token hanya ditandatangani dan diverifikasi dengan HS256; algoritma lain ditolak (401).
- Login, register, ganti password, dan hapus akun dibatasi per IP dengan `@nestjs/throttler` (`AUTH_RATE_LIMIT_PER_MINUTE`, default 5 per menit; issue #14). Header `Retry-After` boleh dibaca frontend lewat CORS.
- Header `X-Powered-By` tidak dikirim.

### Authorization
Setiap query terhadap buku harus mempertimbangkan pemiliknya.

Contoh konsep:

```typescript
where: {
  id: bookId,
  userId: authenticatedUser.id
}
```

Jangan menggunakan userId dari request body untuk menentukan pemilik buku.

### Logout
Gunakan pendekatan stateless. Frontend menghapus token. Backend tidak membuat blacklist atau refresh token pada versi ini.

## 7. API Contract Responsibility

Panji harus menyediakan dokumentasi berikut. **Status: tersedia lengkap di `docs/API-CONTRACT.md`.**

### Authentication
- Register request dan response.
- Login request dan response.
- Current user response.
- Update profile, change password, dan delete account request dan response.

### Books
- Create request dan response.
- List response.
- Detail response.
- Update request dan response.
- Delete response.
- Bulk update dan bulk delete request dan response.
- Stats response (dashboard).
- Export CSV response dan import CSV request/response.

### Categories
- Category list response.

### Query Parameters
- page
- limit
- search (judul atau penulis)
- title dan author (sama seluruhnya)
- status
- categoryId (UUID, atau `none` untuk tanpa kategori)
- finishedYear
- sort (`newest`, `title`, `author`, `finished`, `rating`)

### Error Handling
Gunakan HTTP status yang sesuai:
- 200 OK — GET, login, PATCH, DELETE, impor CSV, ubah dan hapus banyak buku, ganti password, hapus akun
- 201 Created — register, create book
- 400 Bad Request — validasi gagal, field tidak dikenal, ID bukan UUID, kategori tidak ada, password saat ini salah
- 401 Unauthorized — token tidak ada/tidak valid, kredensial login salah
- 404 Not Found — buku tidak ada **atau milik user lain** (dilewati saat mengubah atau menghapus banyak buku)
- 409 Conflict — email sudah terdaftar
- 413 Payload Too Large — body JSON lebih dari 2 MB
- 429 Too Many Requests — percobaan login, register, ganti password, atau hapus akun melebihi batas
- 500 Internal Server Error — kesalahan tak terduga

## 8. Backend Structure (aktual)

Rancangan awal di versi 1.0 diikuti; struktur di bawah adalah hasil implementasi.

```text
backend/
├── bruno/                       # Koleksi Bruno: 01 Auth, 02 Categories, 03 Books, 04 Ownership, 05 Stats, 06 Hardening, 07 Sort and Search, 08 CSV, 09 Reading Dates, 10 Account, 11 Book Details, 12 Uncategorized and Same Book, 13 Bulk Changes
├── prisma/
│   ├── schema.prisma
│   ├── migrations/              # 20261113060551_init, 20261223165400_add_reading_dates, 20261223180500_add_token_version, 20261225055800_add_book_details
│   └── seed.ts                  # Seed kategori global (npm run db:seed)
├── prisma7.config.ts            # Konfigurasi Prisma 7 (schema, migration, seed, DATABASE_URL)
├── test/
│   └── app.e2e-spec.ts          # E2E test (npm run test:e2e)
├── src/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.service.spec.ts  # Unit test normalisasi email (npm test)
│   │   ├── account.service.ts   # Ganti nama, ganti password, hapus akun (+ spec)
│   │   ├── account-limits.ts    # Batas panjang nama dan password
│   │   ├── password.ts          # Hash dan pemeriksaan password (batas 72 byte bcrypt)
│   │   ├── public-user.ts       # Data user yang boleh dikirim di response
│   │   ├── auth.module.ts
│   │   ├── jwt.config.ts        # Validasi JWT_SECRET, JWT_EXPIRES_IN
│   │   ├── jwt.config.spec.ts   # Unit test JWT_EXPIRES_IN (npm test)
│   │   ├── rate-limit.config.ts # Validasi AUTH_RATE_LIMIT_PER_MINUTE (+ spec)
│   │   ├── dto/                 # register, login, update-profile, change-password, delete-account
│   │   ├── strategies/          # jwt.strategy.ts (+ spec: user terhapus atau password sudah diganti → 401)
│   │   ├── guards/              # jwt-auth.guard.ts
│   │   ├── decorators/          # current-user.decorator.ts
│   │   └── interfaces/          # authenticated-user.interface.ts
│   ├── books/
│   │   ├── books.controller.ts
│   │   ├── books.service.ts
│   │   ├── books.service.spec.ts  # Unit test statistik (npm test)
│   │   ├── books.module.ts
│   │   ├── reading-progress.ts  # Aturan status dan tanggal baca (+ spec)
│   │   ├── book-limits.ts       # Batas judul, penulis, catatan, rating, tahun terbit, dan jumlah halaman
│   │   ├── isbn.ts              # Merapikan, memeriksa, dan menulis ISBN (+ spec)
│   │   ├── book-csv.ts          # Kolom, validasi baris, dan duplikat impor (+ spec)
│   │   ├── csv/                 # csv.ts (RFC 4180), csv-date.ts (tanggal ISO dan spreadsheet) (+ spec)
│   │   ├── dto/                 # optional-book-fields (dipakai create-book dan update-book), query-books, book-ids (dipakai bulk-update-books) (+ spec)
│   │   └── validators/          # is-isbn.ts, is-published-year.ts
│   ├── categories/
│   │   ├── categories.controller.ts
│   │   ├── categories.service.ts
│   │   └── categories.module.ts
│   ├── common/
│   │   ├── dates/               # date-only.ts: tanggal tanpa jam (+ spec)
│   │   ├── transforms/          # trim-string.ts: trim dan buang karakter NUL (dipakai DTO auth dan books, dan impor CSV) (+ spec)
│   │   └── validators/          # is-optional-but-not-null.ts (boleh tidak dikirim, tidak boleh null), is-date-only.ts
│   ├── prisma/
│   │   ├── prisma.service.ts
│   │   ├── prisma.module.ts
│   │   ├── prisma-errors.ts     # Kode error Prisma yang dikenali (P2002, P2003, P2025)
│   │   ├── prisma-exception.filter.ts       # Filter global: error Prisma → 409/400/404
│   │   └── prisma-exception.filter.spec.ts  # Unit test pemetaan error (npm test)
│   ├── generated/prisma/        # Prisma Client hasil generate (tidak di-commit)
│   ├── app.module.ts
│   ├── app.setup.ts             # Prefix /api/v1, CORS, ValidationPipe, filter error Prisma
│   └── main.ts
├── .env                         # Tidak di-commit
├── .env.example
└── package.json
```

## 9. Environment Variables

Variabel yang dipakai (lihat `backend/.env.example`):

| Variabel | Wajib | Default | Keterangan |
|---|---|---|---|
| `DATABASE_URL` | Ya | — | Koneksi PostgreSQL |
| `JWT_SECRET` | Ya | — | Minimal 32 karakter; aplikasi menolak start bila kosong/terlalu pendek |
| `JWT_EXPIRES_IN` | Tidak | `1d` | Masa berlaku token. Angka saja = detik (`3600`), atau angka + satuan `s`/`m`/`h`/`d`; format lain membuat aplikasi menolak start |
| `PORT` | Tidak | `3001` | Port backend |
| `CORS_ORIGIN` | Tidak | `http://localhost:3000` | Origin frontend, pisahkan dengan koma bila lebih dari satu |
| `AUTH_RATE_LIMIT_PER_MINUTE` | Tidak | `5` | Batas percobaan login, register, ganti password, dan hapus akun per menit per IP (dihitung terpisah); bilangan bulat positif, nilai lain → aplikasi menolak start |

Integrasi NestJS Observe (beserta `OBSERVE_APP_KEY`/`OBSERVE_APP_SECRET`) dihapus pada 2026-11-15 (GitHub issue #10).

Ketentuan:
- `.env` tidak boleh di-commit. ✅ Ter-ignore Git dan tidak pernah ada di riwayat commit.
- `.env.example` harus disediakan. ✅ `backend/.env.example` dan `frontend/.env.example` (satu file per aplikasi).
- Jangan menaruh credential asli di GitHub. ✅ Riwayat sudah diaudit sebelum push.
- Gunakan secret yang aman di lingkungan deployment.

## 10. Implementation Phases

### Status dan Pemetaan

Penomoran phase di dokumen ini berbeda dengan `MASTER-PROMPT.md` (Phase 0–9; dokumen internal, tidak disertakan di repository). Pemetaan dan status per 2026-11-21:

| Phase (Jobdesk) | Phase (MASTER-PROMPT) | Status |
|---|---|---|
| 1 — Project Preparation | 0, 1 | ✅ Selesai |
| 2 — Backend Setup | 2 | ✅ Selesai |
| 3 — Database | 3 | ✅ Selesai |
| 4 — Authentication | 4 | ✅ Selesai |
| 5 — Book Management | 5 | ✅ Selesai |
| 6 — Category | 6 | ✅ Selesai (daftar kategori final, issue #11) |
| 7 — Integration | 8 | ✅ Frontend terhubung ke backend; alur lengkap diuji di browser 2026-11-21 (issue #29–#34) |
| 8 — Testing & Documentation | 7, 9 | ✅ Backend dan frontend teruji dan terdokumentasi; persiapan demo di issue #13 |

Urutan pengerjaan aktual: Category API dikerjakan **sebelum** Book Management, karena validasi `categoryId` pada buku membutuhkan kategori. Rincian bukti setiap phase ada di `docs/IMPLEMENTATION-LOG.md`.

### Phase 1 — Project Preparation
- Memahami PRD.
- Memahami ERD.
- Memahami API Contract.
- Menyiapkan repository.
- Menyiapkan struktur backend.

### Phase 2 — Backend Setup
- Membuat NestJS project.
- Mengatur konfigurasi.
- Menghubungkan PostgreSQL.
- Mengintegrasikan Prisma.

### Phase 3 — Database
- Membuat schema.
- Membuat migration.
- Membuat seed kategori.
- Menguji koneksi database.

### Phase 4 — Authentication
- Register.
- Password hashing.
- Login.
- JWT.
- Current user.
- Guard.

### Phase 5 — Book Management
- Create.
- Read.
- Update.
- Delete.
- Search.
- Filter.
- Pagination.

### Phase 6 — Category
- Global category.
- Seed.
- Get categories.
- Validasi categoryId.

### Phase 7 — Integration
- Menyiapkan API untuk X.
- Menguji komunikasi frontend-backend.
- Memperbaiki CORS.
- Debugging integrasi.

### Phase 8 — Testing & Documentation
- API testing.
- Ownership testing.
- Authentication testing.
- README.
- Dokumentasi teknis.

## 11. Testing Checklist

Semua item diverifikasi dengan koleksi Bruno (`backend/bruno/`, 202 request / 336 tes), e2e test (`npm run test:e2e`, 163 tes), dan unit test (`npm test`, 299 tes: `AuthService`, `AccountService`, `BooksService` termasuk pencarian, urutan, serta ubah dan hapus banyak buku, nilai `sort`, `title`, `author`, `categoryId`, dan `finishedYear`, aturan tanggal baca, aturan rating, catatan, dan data terbitan, pembaca dan penulis CSV beserta tanggalnya, `JWT_SECRET`, `JWT_EXPIRES_IN`, `AUTH_RATE_LIMIT_PER_MINUTE`, validasi token, normalisasi email, batas `page`, pemetaan error Prisma). Unit dan e2e test backend, serta lint, unit test, dan build frontend, berjalan otomatis di CI GitHub Actions (`.github/workflows/ci.yml`) pada setiap pull request ke `main`. Bukti per item ada di `docs/IMPLEMENTATION-LOG.md`.

### Authentication
- [x] Register berhasil.
- [x] Email duplikat ditolak. *(termasuk beda huruf besar/kecil dan request bersamaan)*
- [x] Password di-hash. *(bcrypt cost 12, dicek di database)*
- [x] Login berhasil.
- [x] Password salah ditolak.
- [x] Token invalid ditolak. *(tanpa token, rusak, tanda tangan palsu, algoritma selain HS256, kedaluwarsa, milik user yang sudah dihapus, diterbitkan sebelum password diganti)*
- [x] Percobaan login, register, ganti password, dan hapus akun yang berlebihan dibatasi. *(429 setelah batas per menit per IP; dihitung terpisah per endpoint)*
- [x] Konfigurasi JWT tidak valid ditolak saat startup. *(`JWT_SECRET` < 32 karakter, format `JWT_EXPIRES_IN` tidak dikenal)*
- [x] Email berspasi di awal/akhir di-trim sebelum validasi.
- [x] Current user berjalan.
- [x] Ganti nama berhasil. *(spasi di awal/akhir dihapus; email dan field lain ditolak 400)*
- [x] Ganti password berhasil. *(password saat ini wajib benar; semua token lama → 401; hanya password baru yang bisa dipakai login)*
- [x] Hapus akun berhasil. *(bukunya ikut terhapus, buku user lain tetap ada; email yang sama bisa didaftarkan lagi)*

### Books
- [x] Create berhasil. *(`status: null` ditolak 400, bukan 500)*
- [x] Get list berhasil.
- [x] Get detail berhasil.
- [x] Update berhasil.
- [x] Delete berhasil.
- [x] Ubah dan hapus banyak buku sekaligus berhasil. *(status dan kategori; tanggal yang tidak lagi berlaku dihapus dan tidak ada yang diisi otomatis; ID berulang dihitung sekali; 5.000 ID diterima; ID bukan UUID atau tanpa perubahan → 400 dan tidak ada buku yang berubah)*
- [x] Search berhasil. *(judul atau penulis; `%`, `_`, `\` dicari apa adanya)*
- [x] Sort berhasil. *(`newest`, `title`, `author`, `finished`, `rating`; nilai lain → 400)*
- [x] Filter berhasil. *(status, kategori, tanpa kategori, judul dan penulis yang sama, dan tahun selesai termasuk 1 Januari dan 31 Desember)*
- [x] Tanggal baca berhasil. *(tanpa jam; sesuai status; tidak terbalik, tidak di masa depan; diuji di zona waktu UTC-8, UTC, dan UTC+14)*
- [x] Rating, catatan, tahun terbit, jumlah halaman, dan ISBN berhasil. *(opsional, `null` mengosongkan, tidak terhapus saat status berubah; ISBN salah ketik → 400)*
- [x] Karakter NUL di teks dibuang. *(sebelumnya 500)*
- [x] Pagination berhasil. *(termasuk batas atas `page`: di luar rentang → 400, bukan 500)*
- [x] Statistik koleksi benar (per status, per kategori, selesai per tahun) dan hanya menghitung buku user sendiri.
- [x] Ekspor CSV berhasil. *(UTF-8 dengan BOM, label status Indonesia, tanggal baca, rating, catatan, dan data terbitan, buku paling lama dulu, judul berawalan `=` diamankan, ISBN tetap utuh di Excel)*
- [x] Impor CSV berhasil. *(koma atau titik koma; tanggal ISO atau format spreadsheet, yang bermakna ganda ditolak; buku yang sudah ada dilewati; satu baris salah → 400 dengan nomor baris dan tidak ada yang disimpan; 500 buku diterima; body > 2 MB → 413)*

### Data Ownership
- [x] Pengguna A hanya melihat buku miliknya.
- [x] Pengguna A tidak dapat membaca buku pengguna B.
- [x] Pengguna A tidak dapat mengubah buku pengguna B.
- [x] Pengguna A tidak dapat menghapus buku pengguna B.
- [x] Ubah dan hapus banyak buku melewati buku pengguna lain dan tidak menghitungnya.
- [x] Ekspor hanya memuat buku milik sendiri; impor selalu masuk ke akun pemilik token.

### Category
- [x] Kategori tersedia.
- [x] Semua pengguna mendapatkan kategori yang sama.
- [x] CategoryId tidak valid ditolak.

## 12. Definition of Done

- [x] Backend NestJS berjalan.
- [x] PostgreSQL terhubung.
- [x] Prisma berjalan.
- [x] Schema dan migration tersedia.
- [x] Kategori global tersedia.
- [x] Authentication berjalan.
- [x] JWT Guard berjalan.
- [x] CRUD buku berjalan.
- [x] Ownership berjalan.
- [x] Search dan filter berjalan.
- [x] Pagination berjalan.
- [x] API Contract sesuai implementasi.
- [x] Frontend dapat menggunakan API. *(diuji end-to-end di browser 2026-11-21)*
- [x] Dokumentasi backend tersedia.

## 13. Working Principles

1. Jangan mengerjakan semua fitur sekaligus.
2. Kerjakan berdasarkan phase.
3. Uji setiap fitur sebelum berpindah tahap.
4. Jangan mengubah database schema tanpa mempertimbangkan dampak relasi.
5. Jangan mengubah API Contract tanpa menginformasikan X.
6. Gunakan Git branch untuk pekerjaan terpisah.
7. Gunakan Pull Request untuk menggabungkan pekerjaan.
8. Pastikan kode dapat dipahami dan dijelaskan kembali oleh Panji.

### Penerapan Alur Git

Pekerjaan backend dibagi ke branch bertumpuk dan digabung lewat Pull Request berurutan (merge commit, bukan squash/rebase):

| Urutan | Branch | Isi |
|---|---|---|
| 1 | `feature/backend-setup` | Prisma, schema, migration |
| 2 | `feature/backend-auth` | Register, login, JWT, `/auth/me`, CORS |
| 3 | `feature/backend-categories` | Seed dan endpoint kategori |
| 4 | `feature/backend-books` | CRUD buku, ownership, e2e test, README backend |
| 5 | `docs/sync-project-docs` | Sinkronisasi dokumen |
| 6 | `fix/register-name-trim` | Nama register di-trim sebelum validasi (bug spasi saja) |
| 7 | `feature/backend-book-stats` | Endpoint statistik `GET /books/stats` untuk dashboard (permintaan mentor) |
| 8 | `fix/book-stats-review` | Perbaikan temuan code review pada endpoint statistik |

PR 1–7 di-merge ke `main` pada 2026-11-14, PR 8 pada 2026-11-15. Branch 8 dibuat dari `main` setelah merge PR 7.

Mulai 2026-11-15, pekerjaan yang masih terbuka dilacak sebagai GitHub Issue (#9–#16); PR yang menyelesaikan issue mencantumkan `Closes #<nomor>`. Temuan audit kode 2026-11-17 dilacak sebagai #22 (hardening backend, branch `fix/backend-hardening`, PR #24) dan #23 (unit test dan CI). Issue #15 (token milik user terhapus, opsi a) dikerjakan di branch `fix/jwt-deleted-user` bersama perbaikan hasil review PR #24 (PR #25). Issue #14 (rate limiting) dikerjakan di branch `feature/auth-rate-limit` (PR #26), dan issue #23 (unit test dan CI) di branch `chore/tests-ci`. Sejak PR #27, setiap PR ke `main` diperiksa CI sebelum di-merge. Mulai 2026-12-24, beberapa fitur boleh masuk lewat satu PR (keputusan Team Lead, agar PR tidak menumpuk): setiap fitur tetap dikerjakan di branch sendiri, lalu digabung ke satu branch sebelum PR dibuat; yang pertama adalah `feature/reading-dates-and-account` (PR #51). Issue dan PR dapat dibuat dari terminal dengan GitHub CLI (`gh`).

**Prinsip utama:** Panji bertanggung jawab memastikan backend aman, database konsisten, API jelas, dan integrasi frontend-backend berjalan.

## Riwayat Revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-11-13 | Baseline awal |
| 1.1 | 2026-11-13 | Sinkronisasi dengan implementasi: endpoint dengan base path dan status, detail schema, struktur backend aktual, environment variable aktual, pemetaan phase, checklist dan DoD, alur Git |
| 1.2 | 2026-11-14 | Status merge PR 1–5, branch perbaikan nama, folder `common/`, jumlah tes; BE-10 statistik koleksi (`GET /books/stats`) untuk dashboard atas permintaan mentor |
| 1.3 | 2026-11-14 | PR 6–7 di-merge; branch perbaikan hasil review; unit test pertama (`books.service.spec.ts`); jumlah tes |
| 1.4 | 2026-11-15 | §9: variabel `OBSERVE_*` dihapus bersama integrasi NestJS Observe (issue #10) |
| 1.5 | 2026-11-15 | §5 dan §10: daftar kategori final dan proteksi JWT `GET /categories` dikonfirmasi (issue #11); jumlah tes e2e |
| 1.6 | 2026-11-17 | Hardening hasil audit kode (issue #22, #16): §8 file baru (`jwt.config.spec.ts`, `prisma-exception.filter.ts`, folder Bruno `06 Hardening`); §9 format `JWT_EXPIRES_IN`; §11 jumlah tes dan item checklist baru; §13 issue #22–#23 |
| 1.7 | 2026-11-17 | Issue #15 (opsi a): §6 token milik user terhapus ditolak; §8 file spec baru; §11 jumlah tes dan checklist token; §13 branch `fix/jwt-deleted-user` |
| 1.8 | 2026-11-17 | Issue #14: §6 rate limiting login/register; §8 `rate-limit.config.ts`; §9 `AUTH_RATE_LIMIT_PER_MINUTE`; §11 jumlah tes dan checklist; §13 branch `feature/auth-rate-limit` |
| 1.9 | 2026-11-17 | Issue #23: §11 jumlah tes dan CI GitHub Actions; §13 branch `chore/tests-ci` dan pemeriksaan CI pada setiap PR |
| 1.10 | 2026-11-21 | Frontend selesai (issue #29–#34): §9 `frontend/.env.example`; §10 status Integration dan Testing & Documentation; §11 checklist "Frontend dapat menggunakan API" dan jumlah request/tes Bruno (88/141) |
| 1.11 | 2026-12-19 | Perbaikan dan clean code: §6 token HS256, `Retry-After` terbaca frontend, tanpa `X-Powered-By`; §8 file baru (`common/validators/`, `prisma/prisma-errors.ts`); §11 jumlah tes e2e (56), CI frontend, checklist token HS256 dan `status: null` |
| 1.12 | 2026-12-19 | Fitur urutan dan pencarian penulis (PRD v1.7): §2D cakupan Book Management API; §7 query parameter `sort` dan `search` judul atau penulis; §8 folder Bruno `07 Sort and Search`; §11 jumlah tes dan checklist sort |
| 1.13 | 2026-12-19 | Fitur ekspor dan impor CSV (PRD v1.8): §2D cakupan Book Management API; §7 response ekspor, request/response impor, status 200 dan 413; §8 folder Bruno `08 CSV`; §11 jumlah tes dan checklist ekspor, impor, serta kepemilikan data |
| 1.14 | 2026-12-24 | Fitur tanggal baca (PRD v1.10): §2D cakupan Book Management API; §4 dua kolom dan migration baru; §7 query parameter `finishedYear` dan `sort=finished`; §8 file baru dan folder Bruno `09 Reading Dates`; §11 jumlah tes dan checklist tanggal baca |
| 1.15 | 2026-12-24 | Fitur kelola akun (PRD v1.11): §2C tanggung jawab; §4 kolom `tokenVersion` dan migration baru; §5 BE-11 sampai BE-13; §6 token lama ditolak, password saat ini, dan rate limiting; §7 kontrak dan status 429; §8 file baru dan folder Bruno `10 Account`; §9 keterangan `AUTH_RATE_LIMIT_PER_MINUTE`; §11 jumlah tes dan checklist akun; §13 beberapa fitur dalam satu PR |
| 1.16 | 2026-12-25 | Fitur rating, catatan, dan data terbitan (PRD v1.12): §2D cakupan Book Management API; §4 lima kolom dan migration baru; §7 `sort=rating`; §8 file baru dan folder Bruno `11 Book Details`; §11 jumlah tes dan checklist |
| 1.17 | 2026-12-25 | Fitur daftar lebih praktis (PRD v1.13): §2D filter tanpa kategori serta judul dan penulis yang sama; §7 query parameter `title`, `author`, dan `categoryId=none`; §8 folder Bruno `12 Uncategorized and Same Book`; §11 jumlah tes dan checklist |
| 1.18 | 2026-12-25 | Fitur ubah dan hapus banyak buku sekaligus (PRD v1.14): §2D cakupan Book Management API; §5 BE-16 dan BE-17, serta BE-14 dan BE-15 (ekspor dan impor CSV) yang belum tercantum; §7 kontrak; §8 file DTO dan folder Bruno `13 Bulk Changes`; §11 jumlah tes dan checklist |
