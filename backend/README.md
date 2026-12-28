# Personal Library Management — Backend

REST API untuk aplikasi Personal Library Management: autentikasi JWT, pengelolaan akun, kategori global, dan manajemen koleksi buku per user, termasuk tanggal baca, rating, catatan, dan data terbitan, perubahan dan penghapusan banyak buku sekaligus, serta ekspor dan impor CSV.

**Stack:** NestJS 12 · PostgreSQL · Prisma 7 · JWT (passport-jwt) · class-validator

Kontrak API lengkap (endpoint, request, response, error): [`docs/API-CONTRACT.md`](../docs/API-CONTRACT.md).

---

## 1. Prasyarat

| Kebutuhan | Versi |
|---|---|
| Node.js | 22.12 atau lebih baru (diuji dengan Node 26) |
| npm | Bawaan Node.js |
| PostgreSQL | 14 atau lebih baru (diuji dengan PostgreSQL 18) |

## 2. Instalasi

**0. Clone repository**

```bash
git clone https://github.com/DDDdonutss/LIBRARY_PERSONAL.git
cd LIBRARY_PERSONAL/backend
```

Semua perintah berikutnya dijalankan di folder `backend/`.

**1. Install dependensi**

```bash
npm install
```

Prisma Client otomatis di-generate setelah install (script `postinstall`).

**2. Siapkan environment**

```bash
cp .env.example .env            # Git Bash / macOS / Linux
copy .env.example .env          # Command Prompt / PowerShell
```

Lalu isi `.env` dengan editor teks (simpan sebagai UTF-8):

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Koneksi PostgreSQL, mis. `postgresql://postgres:password@localhost:5432/personal_library_db?schema=public` |
| `JWT_SECRET` | **Wajib diganti**, minimal 32 karakter. Buat dengan `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Masa berlaku token, default `1d`. Angka saja = detik (`3600`), atau angka + satuan `s`/`m`/`h`/`d` (`15m`, `7d`) |
| `PORT` | Port backend, default `3001` |
| `CORS_ORIGIN` | Origin frontend yang diizinkan, default `http://localhost:3000` |
| `AUTH_RATE_LIMIT_PER_MINUTE` | Batas percobaan login, register, ganti password, dan hapus akun per menit per IP (dihitung terpisah), default `5`. Bilangan bulat positif; nilai lain membuat aplikasi menolak start |

Aplikasi **menolak start** bila `JWT_SECRET` kosong atau kurang dari 32 karakter, atau bila format `JWT_EXPIRES_IN` tidak dikenal. File `.env` tidak boleh di-commit.

**3. Buat database**

```bash
psql -U postgres -c "CREATE DATABASE personal_library_db;"
```

**4. Jalankan migration dan seed kategori**

```bash
npm run db:migrate   # membuat tabel User, Book, Category
npm run db:seed      # mengisi kategori global (aman dijalankan berulang)
```

**5. Jalankan backend**

```bash
npm run start:dev
```

API tersedia di **`http://localhost:3001/api/v1`**. Server siap bila log menampilkan `Nest application successfully started`.

**Memperbarui versi yang sudah terpasang**

Setelah `git pull`, hentikan backend, lalu jalankan:

```bash
npm install          # sekaligus membuat ulang Prisma Client
npm run db:migrate   # menerapkan migration baru; data yang ada tidak hilang
npm run start:dev
```

Tanpa `npm run db:migrate`, login, daftar akun, dan semua request buku menjawab 500 karena kolom barunya belum ada di database.

**Memeriksa celah di dependensi**

```bash
npm audit   # 0 celah per 2026-12-25
```

Blok `overrides` di `package.json` menaikkan tiga paket yang versinya dikunci alat pengembangan: `effect` dan `mysql2` (dibawa Prisma) serta `minimatch` (dibawa NestJS CLI). Setelah Prisma atau NestJS CLI dinaikkan, hapus baris yang terkait, lalu jalankan `npm install` dan `npm audit`. Bila hasilnya tetap 0, baris itu tidak diperlukan lagi.

Jangan jalankan `npm audit fix --force`: perintah itu bisa menaikkan Prisma ke versi mayor berikutnya, yang belum diuji dengan aplikasi ini.

## 3. Script

| Script | Fungsi |
|---|---|
| `npm run start:dev` | Menjalankan backend dengan auto-reload |
| `npm run build` | Build ke `dist/` |
| `npm run start:prod` | Menjalankan hasil build (`node dist/main`) — set environment variable terlebih dahulu |
| `npm run db:migrate` | Menerapkan migration ke database (`prisma migrate deploy`) |
| `npm run db:seed` | Mengisi kategori global |
| `npm run prisma:generate` | Generate ulang Prisma Client (setelah mengubah `schema.prisma`) |
| `npm run lint` | Lint dengan oxlint (`src/`, `test/`, `prisma/`) |
| `npm run format` | Format kode dengan Prettier (`src/`, `test/`, `prisma/`, dan file konfigurasi `*.ts` di folder `backend/`) |
| `npm run format:check` | Cek format yang sama tanpa mengubah file (dipakai CI) |
| `npm test` | Unit test (Vitest, tanpa database, 299 tes): `AuthService` (register, login, user saat ini), `AccountService` (ganti nama, ganti password, hapus akun), `BooksService` (pencarian judul atau penulis, judul dan penulis yang sama, buku tanpa kategori, urutan, filter tahun, statistik, ubah dan hapus banyak buku, pemetaan error update/hapus), nilai `sort`, `title`, `author`, `categoryId`, dan `finishedYear`, daftar `ids`, aturan status dan tanggal baca, aturan rating, catatan, tahun terbit, jumlah halaman, dan ISBN, perapian teks, pembaca tanggal ISO dan spreadsheet, pembaca dan penulis CSV beserta pemetaan kolom, validasi baris, dan duplikat impor, konfigurasi `JWT_SECRET`, `JWT_EXPIRES_IN`, dan `AUTH_RATE_LIMIT_PER_MINUTE`, validasi token, batas `page`, dan pemetaan error Prisma (`src/**/*.spec.ts`) |
| `npm run test:e2e` | E2E test: seluruh API terhadap database dari `.env` (lihat §5) |

Saat mengembangkan schema, buat migration baru dengan `npx prisma migrate dev --name <nama_perubahan>`.

## 4. Endpoint

Base URL: `http://localhost:3001/api/v1`. 🔒 = membutuhkan header `Authorization: Bearer <accessToken>`.

| Method | Path | Keterangan |
|---|---|---|
| POST | `/auth/register` | Daftar akun, mengembalikan `accessToken` |
| POST | `/auth/login` | Login, mengembalikan `accessToken` |
| GET | `/auth/me` 🔒 | Data user yang sedang login |
| PATCH | `/auth/me` 🔒 | Ganti nama |
| POST | `/auth/change-password` 🔒 | Ganti password dengan `{ currentPassword, newPassword }`; semua token lama tidak berlaku lagi |
| POST | `/auth/delete-account` 🔒 | Hapus akun beserta seluruh bukunya dengan `{ currentPassword }` |
| GET | `/categories` 🔒 | Daftar kategori global |
| POST | `/books` 🔒 | Tambah buku |
| GET | `/books` 🔒 | Daftar buku milik user (`page`, `limit`, `search` judul atau penulis, `title` dan `author` yang sama seluruhnya, `status`, `categoryId` atau `none` untuk tanpa kategori, `finishedYear`, `sort` = `newest`/`title`/`author`/`finished`/`rating`) |
| GET | `/books/stats` 🔒 | Ringkasan untuk dashboard: total, jumlah per status, jumlah per kategori, jumlah selesai per tahun |
| GET | `/books/export` 🔒 | Seluruh koleksi sebagai file CSV (UTF-8 dengan BOM) |
| POST | `/books/import` 🔒 | Tambah banyak buku dari isi CSV `{ csv }`; buku yang sudah ada dilewati |
| POST | `/books/bulk-update` 🔒 | Ubah status, kategori, atau keduanya untuk maks. 5.000 buku dengan `{ ids, status, categoryId }`; tanggal baca yang tidak lagi berlaku dihapus |
| POST | `/books/bulk-delete` 🔒 | Hapus maks. 5.000 buku dengan `{ ids }` |
| GET | `/books/:id` 🔒 | Detail buku |
| PATCH | `/books/:id` 🔒 | Ubah buku (sebagian); mengubah status menghapus tanggal baca yang tidak lagi berlaku |
| DELETE | `/books/:id` 🔒 | Hapus buku |

Logout dilakukan di frontend dengan menghapus token (stateless, tanpa endpoint).

## 5. Pengujian API

### E2E test (otomatis)

```bash
npm run test:e2e
```

Menjalankan 163 test (auth, kelola akun, kategori, buku, urutan dan pencarian penulis, buku tanpa kategori dan buku yang sama, tanggal baca, filter tahun selesai, rating, catatan, dan data terbitan, statistik, ubah dan hapus banyak buku termasuk 5.000 ID sekaligus, ekspor dan impor CSV termasuk impor 500 buku dan batas body 2 MB, kepemilikan data, hardening input, token kedaluwarsa, milik user yang sudah dihapus, diterbitkan sebelum password diganti, atau ditandatangani algoritma selain HS256, register paralel, rate limiting beserta header `Retry-After` yang terbaca browser, dan tanpa header `X-Powered-By`) terhadap aplikasi lengkap dengan konfigurasi yang sama seperti `main.ts`. Server **tidak** perlu dijalankan terlebih dahulu.

- Prasyarat: `.env` terisi, migration diterapkan, dan kategori sudah di-seed.
- Test memakai database dari `DATABASE_URL`. Test membuat user uji sendiri (`e2e.*@example.com`) lalu **menghapus hanya user tersebut** di akhir; data lain tidak disentuh.

### CI (GitHub Actions)

Workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) berjalan pada setiap pull request ke `main` dan setiap push ke `main`: `npm ci`, lint, type check, cek format Prettier (`npm run format:check`), unit test, build, lalu migration + seed + e2e test terhadap PostgreSQL 18 (service container, database baru setiap run) dengan Node 26. Job terpisah memeriksa frontend (lint, unit test, build). Koleksi Bruno tidak dijalankan di CI.

### Bruno (manual atau CLI)

Koleksi Bruno ada di [`bruno/`](./bruno): 202 request dan 336 tes untuk auth, kategori, buku, kepemilikan data, statistik, hardening input (termasuk parameter query kosong, `categoryId` null atau string kosong, dan field asing pada `PATCH`), urutan dan pencarian penulis, ekspor dan impor CSV, tanggal baca, kelola akun, rating, catatan, dan data terbitan, buku tanpa kategori dan buku yang sama, serta ubah dan hapus banyak buku. Folder `05 Stats`, `06 Hardening`, `07 Sort and Search`, `08 CSV`, `09 Reading Dates`, `10 Account`, `11 Book Details`, `12 Uncategorized and Same Book`, dan `13 Bulk Changes` mandiri dan bisa dijalankan sendiri (mis. `npx @usebruno/cli run "05 Stats" --env local`).

Dengan backend berjalan dan kategori sudah di-seed:

```bash
cd bruno
npx @usebruno/cli run --env local -r
```

Hasil yang diharapkan: `Status ✓ PASS`. Koleksi dapat dijalankan berulang (email user uji dibuat unik per run). Folder `bruno/` juga bisa dibuka di aplikasi Bruno, lalu pilih environment `local`.

Catatan: setiap run membuat user dan buku uji baru di database.

Koleksi lengkap mengirim 22 request register dan 9 request login dalam beberapa detik, melebihi batas default `AUTH_RATE_LIMIT_PER_MINUTE` (5 per menit per IP) sehingga sebagian akan mendapat 429. Saat menjalankan koleksi lengkap, jalankan backend dengan batas lebih longgar, mis. `AUTH_RATE_LIMIT_PER_MINUTE=50` di `.env` lokal. Rate limiting sendiri diuji oleh e2e test.

### Database terpisah untuk pengujian

E2e test dan Bruno menulis ke database di `DATABASE_URL`, dan Bruno meninggalkan user serta buku ujinya di sana. Agar database sehari-hari tidak tersentuh, jalankan server PostgreSQL kedua di folder sementara. Server ini hanya menerima koneksi dari komputer sendiri dan tidak meminta password. Dibutuhkan PostgreSQL 15 ke atas; di Windows, programnya ada di `C:\Program Files\PostgreSQL\<versi>\bin`.

```bash
initdb -D <folder> -U postgres -A trust -E UTF8 --locale=C --locale-provider=icu --icu-locale=en-US
pg_ctl -D <folder> -o "-p 5544" -l <folder>.log start
createdb -h 127.0.0.1 -p 5544 -U postgres personal_library_test
```

Lalu isi `DATABASE_URL` di terminal yang sama. Nilai dari terminal didahulukan daripada `.env`, sehingga `.env` tidak perlu diubah:

```bash
export DATABASE_URL="postgresql://postgres@127.0.0.1:5544/personal_library_test?schema=public"    # Git Bash / macOS / Linux
$env:DATABASE_URL = "postgresql://postgres@127.0.0.1:5544/personal_library_test?schema=public"   # PowerShell
```

Setelah itu jalankan `npm run db:migrate`, `npm run db:seed`, dan pengujiannya dari terminal tersebut. Bila sudah selesai, matikan dengan `pg_ctl -D <folder> stop` dan hapus foldernya.

### Collation database

Tes urutan judul dan penulis (dua di e2e test dan dua di folder Bruno `07 Sort and Search`) membutuhkan database dengan collation bahasa, mis. `en_US.utf8`, seperti bawaan PostgreSQL di Windows dan Docker. Pada collation `C` keempatnya gagal, karena semua huruf besar diurutkan sebelum huruf kecil.

## 6. Struktur Proyek

```text
backend/
├── bruno/                 # Koleksi pengujian API (Bruno)
├── prisma/
│   ├── schema.prisma      # Model User, Book, Category + enum BookStatus
│   ├── migrations/        # Migration SQL
│   └── seed.ts            # Seed kategori global
├── prisma7.config.ts      # Konfigurasi Prisma (schema, migration, seed, DATABASE_URL)
├── test/
│   └── app.e2e-spec.ts    # E2E test API
└── src/
    ├── auth/              # Register, login, JWT strategy/guard, kelola akun, rate limiting
    ├── books/             # CRUD buku, search, filter, pagination, statistik, ownership, tanggal baca, rating dan data terbitan, ubah/hapus banyak buku, ekspor/impor CSV
    │   ├── csv/           # Pembaca dan penulis CSV (RFC 4180, koma atau titik koma, pelindung formula, tanggal)
    │   └── validators/    # IsIsbn dan IsPublishedYear
    ├── categories/        # GET /categories
    ├── common/            # trimString (trim dan buang karakter NUL sebelum validasi), IsOptionalButNotNull (boleh tidak dikirim, tidak boleh null), IsDateOnly dan tanggal tanpa jam
    ├── prisma/            # PrismaService (koneksi database), kode error Prisma, filter global error Prisma
    ├── generated/prisma/  # Prisma Client hasil generate (tidak di-commit)
    ├── app.module.ts
    ├── app.setup.ts       # Prefix /api/v1, CORS, batas body JSON 2 MB, ValidationPipe, filter error Prisma (dipakai main.ts dan e2e)
    └── main.ts            # Membuat aplikasi dan listen di PORT
```

## 7. Aturan Keamanan yang Diterapkan

- Password di-hash dengan bcrypt (cost 12); `passwordHash` tidak pernah dikirim di response.
- Semua endpoint buku dan kategori dilindungi JWT. Token ditandatangani dan diverifikasi hanya dengan HS256; token dengan algoritma lain atau milik user yang sudah dihapus ditolak (401) di semua endpoint.
- Setiap token memuat `tokenVersion`, dan nilainya di database naik setiap password diganti. Semua token yang diterbitkan sebelumnya ditolak (401), sehingga orang lain yang masih masuk ikut keluar.
- Ganti password dan hapus akun meminta password saat ini, sehingga token yang dicuri saja tidak cukup untuk mengambil alih atau menghapus akun. Hapus akun ikut menghapus semua bukunya (`onDelete: Cascade`).
- Login, register, ganti password, dan hapus akun dibatasi per IP (`AUTH_RATE_LIMIT_PER_MINUTE`, default 5 per menit, dihitung terpisah); kelebihannya dijawab 429 dengan header `Retry-After`, yang boleh dibaca frontend lewat CORS (`Access-Control-Expose-Headers`). Hitungan disimpan di memori proses: berlaku per instance aplikasi dan hilang saat restart. Di belakang reverse proxy, atur `trust proxy` agar IP klien terbaca benar.
- Setiap query buku memfilter `userId` dari token. Buku milik user lain menghasilkan 404, atau dilewati saat mengubah dan menghapus banyak buku.
- `userId` dari body request ditolak (400); field yang tidak dikenal juga ditolak.
- Error database yang dikenali tetapi tidak ditangani service (unique, foreign key, record tidak ada) dikembalikan sebagai 409/400/404, bukan 500, dan dicatat sebagai warning di log server.
- Header `X-Powered-By` tidak dikirim, sehingga framework server tidak diumumkan.
- Body JSON dibatasi 2 MB (lebih besar → 413). Impor CSV dibatasi 500 buku dan 1.000.000 karakter, dan seluruh baris divalidasi sebelum ada yang disimpan.
- File ekspor CSV memberi awalan `'` pada judul, penulis, atau catatan yang diawali `=`, `+`, `-`, atau `@`, sehingga spreadsheet tidak menjalankannya sebagai formula (CSV injection).
- Secret disimpan di `.env` (di-ignore Git); `.env.example` hanya berisi placeholder.
- Tidak ada telemetri ke layanan eksternal. Log hanya ditulis ke console oleh Logger bawaan NestJS.

## 8. Konvensi Kode

Kode ditulis tanpa komentar (clean code): maksud kode disampaikan lewat nama yang jelas, fungsi kecil, dan tes. Komentar yang hanya menjelaskan ulang kode tidak ditambahkan. File hasil generate dan migration yang sudah diterapkan dibiarkan apa adanya.
