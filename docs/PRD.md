# Product Requirements Document (PRD)
# Personal Library Management

**Version:** 1.14  
**Status:** Final — Baseline Pengembangan (v1.1 menambahkan keputusan implementasi backend; v1.2 memperbaiki aturan validasi nama dan memasukkan statistik dashboard sederhana ke scope atas permintaan mentor; v1.3 memfinalkan daftar kategori dan akses `GET /categories`; v1.4–v1.5 merinci aturan validasi hasil hardening backend tanpa mengubah scope; v1.6 menambahkan rate limiting login/register; v1.7 menambahkan urutan daftar buku dan pencarian berdasarkan penulis; v1.8 menambahkan ekspor dan impor CSV; v1.9 menambahkan pilihan tema terang atau gelap; v1.10 menambahkan tanggal baca dan laporan cetak; v1.11 menambahkan pengelolaan akun; v1.12 menambahkan rating, catatan, dan data terbitan buku; v1.13 membuat daftar buku dan dashboard lebih praktis, dan memperingatkan buku ganda; v1.14 menambahkan perubahan dan penghapusan banyak buku sekaligus; kedelapannya atas permintaan Team Lead)  
**Project Type:** Full-Stack Web Application  
**Architecture:** Monorepo  
**Team Size:** 2 Developers

---

## 1. Project Overview

### 1.1 Product Description
Personal Library Management adalah aplikasi web untuk mengelola koleksi buku pribadi secara digital.

Pengguna dapat membuat akun, login, menambahkan buku, melihat koleksi, memperbarui informasi buku, menghapus buku, mencari buku, serta mengubah status membaca.

Aplikasi mendukung banyak pengguna dengan koleksi yang terisolasi. Setiap pengguna hanya dapat mengakses dan mengelola buku miliknya sendiri.

### 1.2 Problem Statement
Pengelolaan koleksi buku secara manual dapat menyulitkan pengguna dalam:
- Mencatat buku yang dimiliki.
- Mengetahui buku yang ingin dibaca.
- Memantau buku yang sedang dibaca.
- Mengetahui buku yang sudah selesai dibaca.
- Mencari buku tertentu dalam koleksi.

### 1.3 Product Goals
1. Menyediakan aplikasi pengelolaan koleksi buku pribadi.
2. Memudahkan pencatatan dan pencarian buku.
3. Mengelompokkan buku berdasarkan kategori.
4. Memantau status membaca.
5. Menerapkan autentikasi dan otorisasi menggunakan JWT.
6. Menerapkan integrasi frontend, backend, dan database.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js |
| Backend | NestJS |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT |
| API | REST API |
| Validation | DTO + class-validator |
| API Testing | Bruno (`backend/bruno/`) + e2e test Vitest/supertest + unit test Vitest |
| Version Control | Git & GitHub |

Versi yang dipakai backend: NestJS 12, Prisma 7, PostgreSQL 14+ (diuji dengan 18), Node.js 22.12+ (diuji dengan 26).

## 3. Target Users

Pengguna umum yang ingin mengelola koleksi buku pribadi. Sistem mendukung banyak akun. Setiap akun mempunyai koleksi buku yang terpisah.

## 4. Functional Requirements

### 4.1 Authentication

| ID | Requirement | Description |
|---|---|---|
| FR-01 | Register | Pengguna dapat membuat akun |
| FR-02 | Login | Pengguna dapat masuk menggunakan email dan password |
| FR-03 | Current User | Sistem menyediakan informasi pengguna yang sedang login |
| FR-04 | Logout | Frontend menghapus token autentikasi |

### 4.2 Book Management

| ID | Requirement | Description |
|---|---|---|
| FR-05 | Create Book | Pengguna dapat menambahkan buku |
| FR-06 | Read Books | Pengguna dapat melihat daftar buku miliknya |
| FR-07 | Book Detail | Pengguna dapat melihat detail buku |
| FR-08 | Update Book | Pengguna dapat mengubah informasi buku |
| FR-09 | Delete Book | Pengguna dapat menghapus buku |
| FR-10 | Search | Pengguna dapat mencari berdasarkan judul atau penulis (ditambahkan v1.7: penulis) |
| FR-11 | Filter | Pengguna dapat memfilter berdasarkan status, kategori atau tanpa kategori, dan tahun selesai dibaca (ditambahkan v1.10: tahun; v1.13: tanpa kategori) |
| FR-12 | Pagination | Sistem menampilkan daftar buku secara bertahap |
| FR-15 | Sort | Pengguna dapat mengurutkan daftar buku: terbaru (bawaan), judul A–Z, penulis A–Z, terakhir selesai dibaca, atau rating tertinggi (ditambahkan v1.7; terakhir selesai v1.10; rating v1.12) |
| FR-16 | Export CSV | Pengguna dapat mengunduh seluruh koleksinya sebagai file CSV yang bisa dibuka di spreadsheet (ditambahkan v1.8) |
| FR-17 | Import CSV | Pengguna dapat menambahkan banyak buku sekaligus dari file CSV; buku yang judul dan penulisnya sudah ada di koleksi dilewati (ditambahkan v1.8) |

### 4.3 Global Category

| ID | Requirement | Description |
|---|---|---|
| FR-13 | Get Categories | Pengguna dapat mengambil daftar kategori global |

Ketentuan:
- Kategori bersifat global.
- Semua pengguna menggunakan daftar kategori yang sama.
- Kategori disediakan melalui database seed.
- Pengguna dapat memilih kategori ketika menambahkan atau mengubah buku.
- Pengguna tidak dapat membuat atau menghapus kategori.
- Daftar kategori hanya dapat diambil oleh pengguna yang sudah login (JWT), karena kategori hanya dibutuhkan saat mengelola buku.

Daftar kategori **final** (disepakati tim 2026-11-15, GitHub issue #11), disediakan oleh seed (`backend/prisma/seed.ts`):
- Fiction
- Science
- Technology
- History
- Education
- Other

Tidak ada kategori kustom maupun fitur pengelolaan kategori pada scope saat ini.

### 4.4 Dashboard Statistics (ditambahkan v1.2)

| ID | Requirement | Description |
|---|---|---|
| FR-14 | Book Statistics | Pengguna dapat melihat ringkasan koleksinya: total buku, jumlah per status membaca, jumlah per kategori, dan jumlah yang selesai dibaca tahun ini, lalu membuka daftar buku di balik setiap angkanya (ditambahkan v1.10: tahun ini; v1.13: membuka daftar) |

Ketentuan:
- Ringkasan hanya menghitung buku milik pengguna yang login.
- Backend menyediakan `GET /books/stats` (dihitung di database, bukan dari daftar berhalaman).
- Tampilan dashboard (kartu angka/grafik sederhana) menjadi tanggung jawab frontend.

### 4.5 Tampilan (ditambahkan v1.9)

| ID | Requirement | Description |
|---|---|---|
| FR-18 | Theme | Pengguna dapat memilih tema terang, gelap, atau mengikuti tema perangkat (bawaan) |

Ketentuan:
- Pilihan tema tersedia di header dan di halaman Masuk/Daftar, dan disimpan di browser.
- Tema terpasang sebelum halaman tampil, tanpa kilatan tema lain.
- Pilihan "ikuti perangkat" langsung mengikuti perubahan tema perangkat.
- Fitur ini hanya di frontend; tidak ada perubahan API.

### 4.6 Tanggal Baca dan Laporan Cetak (ditambahkan v1.10)

| ID | Requirement | Description |
|---|---|---|
| FR-19 | Reading Dates | Pengguna dapat mencatat tanggal mulai dan tanggal selesai membaca setiap buku |
| FR-20 | Print Report | Pengguna dapat mencetak daftar buku sebagai laporan bergaya invoice, atau menyimpannya sebagai PDF |

Ketentuan tanggal baca:
- Mengubah status menjadi "Sedang dibaca" mengisi tanggal mulai dengan hari ini, dan menjadi "Selesai dibaca" mengisi tanggal selesai dengan hari ini. Tanggal yang sudah terisi tidak ditimpa. Keduanya bisa dikoreksi atau dikosongkan di halaman detail. Mengubah status banyak buku sekaligus tidak mengisi tanggal (§4.10).
- Untuk buku yang baru ditambahkan atau diimpor, tanggal boleh diisi tetapi **tidak** diisi otomatis, karena buku itu bisa saja sudah lama selesai dibaca.
- Mengembalikan status ("Selesai" ke "Sedang", atau ke "Ingin dibaca") menghapus tanggal yang tidak lagi berlaku. Aplikasi menyebutkan tanggal yang akan hilang dan meminta konfirmasi lebih dulu.
- Dashboard menampilkan "Selesai tahun ini".
- Buku yang sudah selesai sebelum v1.10 tidak punya tanggal, sehingga "Selesai tahun ini" mulai dari 0 sampai tanggalnya diisi.

Ketentuan laporan cetak:
- Isinya daftar yang sedang ditampilkan (pencarian, filter, dan urutan), termasuk **semua halamannya**: judul, penulis, kategori, rating (v1.12), status, tanggal mulai, tanggal selesai, dan lama membaca, lalu jumlah buku per status dan totalnya.
- Laporan tidak memuat harga. Nomor laporan (`PL-YYYYMMDD`) hanya penanda tanggal cetak dan tidak disimpan.
- Kertas A4 dengan latar putih, juga saat aplikasi memakai tema gelap. Pencetakan memakai dialog cetak browser; tidak ada PDF yang dibuat di server.
- Fitur cetak hanya di frontend; tidak ada endpoint khusus.

### 4.7 Kelola Akun (ditambahkan v1.11)

| ID | Requirement | Description |
|---|---|---|
| FR-21 | Edit Profile | Pengguna dapat mengganti namanya |
| FR-22 | Change Password | Pengguna dapat mengganti password dengan memasukkan password saat ini |
| FR-23 | Delete Account | Pengguna dapat menghapus akunnya beserta seluruh bukunya |

Ketentuan:
- Ketiganya ada di satu halaman, "Akun", yang dibuka dari menu.
- Password baru mengikuti aturan yang sama dengan registrasi, diketik dua kali, dan harus berbeda dari password saat ini.
- Setelah password diganti, semua sesi berakhir di semua perangkat, termasuk yang sedang dipakai. Pengguna masuk lagi dengan password baru.
- Menghapus akun membutuhkan password dan satu konfirmasi, lalu langsung permanen: tidak ada masa tunggu dan tidak bisa dibatalkan. Tombol "Ekspor CSV" ada di bagian yang sama agar koleksi bisa disimpan lebih dulu.
- Setelah akun dihapus, email yang sama boleh didaftarkan lagi sebagai akun baru tanpa buku.
- Email tidak bisa diganti dan "lupa password" belum tersedia, karena keduanya membutuhkan layanan email (§10).

### 4.8 Rating, Catatan, dan Data Terbitan (ditambahkan v1.12)

| ID | Requirement | Description |
|---|---|---|
| FR-24 | Rating and Notes | Pengguna dapat memberi rating 1 sampai 5 bintang dan menulis catatan pribadi untuk setiap buku |
| FR-25 | Publication Details | Pengguna dapat mencatat tahun terbit, jumlah halaman, dan ISBN setiap buku |

Ketentuan:
- Semuanya opsional, bisa diisi saat menambah atau mengubah buku, dan bisa dikosongkan lagi.
- Rating dan catatan tidak bergantung pada status membaca. Mengubah status tidak pernah menghapusnya.
- Rating tampil sebagai bintang di daftar buku dan di halaman detail, dan daftar bisa diurutkan dari rating tertinggi. Catatan hanya tampil di halaman detail dan tidak ikut dicetak.
- ISBN boleh ditulis dengan atau tanpa tanda hubung. Angka kontrolnya diperiksa, sehingga salah ketik ketahuan. Dua buku boleh memiliki ISBN yang sama.
- Semuanya ikut diekspor dan diimpor lewat CSV.
- Buku yang dicatat sebelum v1.12 tidak berubah; data barunya kosong.
- Belum tersedia: filter dan rata-rata rating, pencarian berdasarkan catatan atau ISBN, dan pengisian data buku otomatis dari ISBN.

### 4.9 Daftar Lebih Praktis dan Buku Ganda (ditambahkan v1.13)

| ID | Requirement | Description |
|---|---|---|
| FR-26 | Duplicate Warning | Pengguna diperingatkan sebelum menyimpan buku yang judul dan penulisnya sudah ada di koleksinya |
| FR-27 | Books per Page | Pengguna dapat memilih jumlah buku per halaman: 10 (bawaan), 25, 50, atau 100 |

Ketentuan buku ganda:
- Buku dianggap sama bila judul **dan** penulisnya sama, tanpa membedakan huruf besar/kecil dan spasi di awal/akhir. Aturannya sama dengan impor CSV (FR-17). ISBN tidak dibandingkan.
- Peringatan muncul di form setelah judul dan penulis diketik, beserta status buku yang sudah ada dan tautan untuk membukanya. Saat disimpan, aplikasi meminta konfirmasi.
- Aplikasi memperingatkan, tetapi tidak melarang, karena seseorang bisa memiliki dua buku yang sama. API juga menerimanya.
- Saat mengubah buku, pengguna hanya diperingatkan bila judul atau penulisnya diganti, bukan saat hanya huruf besar/kecil atau data lain yang berubah.
- Belum tersedia: mencari atau menggabungkan buku ganda yang sudah tersimpan.

Ketentuan daftar dan dashboard:
- Jumlah buku per halaman diingat di browser, seperti tema (§4.5), sehingga tidak ikut ke perangkat lain. Mengubahnya kembali ke halaman 1.
- Filter kategori memiliki pilihan "Tanpa kategori", yang juga berlaku di laporan cetak.
- Setiap angka dan setiap kategori di dashboard, termasuk "Tanpa kategori", membuka daftar berisi buku yang dihitungnya.

### 4.10 Ubah dan Hapus Banyak Buku Sekaligus (ditambahkan v1.14)

| ID | Requirement | Description |
|---|---|---|
| FR-28 | Bulk Update | Pengguna dapat mengubah status, kategori, atau keduanya untuk banyak buku sekaligus |
| FR-29 | Bulk Delete | Pengguna dapat menghapus banyak buku sekaligus |

Ketentuan memilih buku:
- Buku dipilih dengan kotak centang di daftar, satu per satu atau satu halaman sekaligus. Setelah satu halaman dipilih, aplikasi menawarkan "Pilih semua", yaitu semua buku yang cocok dengan pencarian dan filter, termasuk di halaman lain. Paling banyak 5.000 buku sekali pilih.
- Pilihan dikosongkan setiap kali daftarnya berganti (halaman, pencarian, filter, urutan, atau jumlah per halaman), supaya buku yang tidak lagi terlihat tidak ikut berubah atau terhapus tanpa disadari.

Ketentuan mengubah:
- Yang bisa diubah sekaligus hanya status dan kategori, termasuk mengosongkan kategori.
- Status baru menghapus tanggal baca yang tidak lagi berlaku (§7 butir 11). Sebelum disimpan, aplikasi menyebutkan berapa buku yang akan kehilangan tanggalnya.
- Berbeda dengan mengubah satu buku (§4.6), tanggal **tidak** diisi otomatis. Banyak buku biasanya diubah sekaligus untuk merapikan koleksi lama atau hasil impor, sehingga tanggal hari ini akan membuat "Selesai tahun ini" keliru. Aplikasi menyebutkan berapa buku yang tanggalnya tetap kosong.

Ketentuan menghapus:
- Aplikasi meminta konfirmasi yang menyebutkan jumlah bukunya. Buku yang dihapus tidak bisa dikembalikan, sehingga aplikasi mengingatkan untuk mengekspor CSV lebih dulu.

Untuk keduanya, permintaan yang gagal tidak mengubah satu buku pun. Buku yang sudah tidak ada, mis. karena dihapus di tab lain, dilewati dan jumlahnya disebutkan.

## 5. Book Status

| Enum | Description |
|---|---|
| WANT_TO_READ | Ingin dibaca |
| READING | Sedang dibaca |
| COMPLETED | Selesai dibaca |

Buku baru yang dibuat tanpa status otomatis berstatus `WANT_TO_READ`.

## 6. Data Requirements

### 6.1 User

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| name | String | Nama pengguna |
| email | String | Email unik |
| passwordHash | String | Password yang sudah di-hash |
| tokenVersion | Integer | Naik satu setiap password diganti, sehingga token lama tidak berlaku lagi (v1.11) |
| createdAt | DateTime | Waktu pembuatan |
| updatedAt | DateTime | Waktu perubahan |

### 6.2 Book

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| title | String | Judul buku |
| author | String | Penulis |
| status | Enum | Status membaca |
| startedOn | Date? | Tanggal mulai dibaca, nullable (v1.10) |
| finishedOn | Date? | Tanggal selesai dibaca, nullable (v1.10) |
| rating | Integer? | Rating 1–5, nullable (v1.12) |
| notes | Text? | Catatan pribadi, nullable (v1.12) |
| publishedYear | Integer? | Tahun terbit, nullable (v1.12) |
| pageCount | Integer? | Jumlah halaman, nullable (v1.12) |
| isbn | String? | ISBN-10 atau ISBN-13 tanpa tanda hubung, nullable (v1.12) |
| userId | UUID | Pemilik buku |
| categoryId | UUID? | Kategori, nullable |
| createdAt | DateTime | Waktu pembuatan |
| updatedAt | DateTime | Waktu perubahan |

### 6.3 Category

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| name | String | Nama kategori unik |
| createdAt | DateTime | Waktu pembuatan |
| updatedAt | DateTime | Waktu perubahan |

### 6.4 Perilaku Relasi (keputusan implementasi)

- Bila user dihapus, seluruh bukunya ikut terhapus (`onDelete: Cascade`).
- Bila kategori dihapus, buku yang memakainya tetap ada dengan `categoryId = null` (`onDelete: SetNull`).
- Aturan pertama dipakai fitur hapus akun (§4.7). Fitur hapus kategori tidak ada; aturan kedua menjaga integritas data di level database.

## 7. Business Rules

1. Email pengguna harus unik.
2. Password wajib di-hash sebelum disimpan.
3. Pengguna harus login untuk mengakses endpoint buku.
4. Setiap buku harus memiliki satu pemilik.
5. Pengguna hanya boleh mengakses buku miliknya.
6. `userId` harus diambil dari JWT, bukan dipercaya dari request frontend.
7. Kategori digunakan bersama oleh seluruh pengguna.
8. Buku boleh tidak mempunyai kategori.
9. Status buku hanya boleh menggunakan enum yang ditentukan.
10. Setiap perubahan data harus tersimpan di PostgreSQL.
11. Tanggal mulai hanya untuk buku yang sedang atau selesai dibaca; tanggal selesai hanya untuk buku yang selesai dibaca dan tidak boleh sebelum tanggal mulai (v1.10).
12. Mengganti password dan menghapus akun wajib menyertakan password saat ini. Mengganti password mengakhiri semua sesi yang ada (v1.11).
13. Rating, catatan, tahun terbit, jumlah halaman, dan ISBN bersifat opsional dan tidak bergantung pada status membaca (v1.12).

### Logout Rule
Logout menggunakan pendekatan stateless:
- Frontend menghapus token.
- Backend tidak menggunakan token blacklist.
- Backend tidak menggunakan refresh token.
- Token yang sudah diterbitkan tetap berlaku sampai kedaluwarsa, password diganti, atau akunnya dihapus.

## 8. Non-Functional Requirements

### 8.1 Security
- Password menggunakan hashing.
- Endpoint privat dilindungi JWT Guard.
- Login, register, ganti password, dan hapus akun dibatasi jumlah percobaannya per IP (rate limiting; default 5 per menit, dihitung terpisah) untuk menghambat tebak password.
- Mengganti password membuat semua token lama tidak berlaku, sehingga orang lain yang masih masuk di perangkat lain ikut keluar (v1.11).
- Data buku diisolasi berdasarkan pengguna.
- File ekspor CSV memberi awalan `'` pada judul, penulis, atau catatan yang diawali `=`, `+`, `-`, atau `@`, agar spreadsheet tidak menjalankannya sebagai formula (v1.8; catatan v1.12).
- Environment variables digunakan untuk konfigurasi rahasia.
- File `.env` tidak boleh masuk repository.

### 8.2 Validation
- Email harus memiliki format valid.
- Password minimal 8 karakter.
- Nama maksimal 100 karakter.
- Judul maksimal 200 karakter.
- Penulis maksimal 150 karakter.
- Status harus termasuk enum yang tersedia.
- Pagination harus memiliki batas yang valid.

Rincian yang ditetapkan saat implementasi:

| Aturan | Nilai |
|---|---|
| Password maksimal | 72 karakter **dan** 72 byte UTF-8 (batas bcrypt) |
| Ganti password | Password saat ini wajib dan harus benar; password baru mengikuti batas yang sama dengan registrasi dan harus berbeda dari password saat ini |
| Hapus akun | Password saat ini wajib dan harus benar |
| Email maksimal | 255 karakter; spasi di awal/akhir dihapus sebelum validasi; disimpan dan dicocokkan dalam huruf kecil |
| Nama, judul, penulis | Spasi di awal/akhir dihapus sebelum validasi; tidak boleh kosong setelahnya (nama berisi spasi saja ditolak 400) |
| Pagination | `page` 1 – 90071992547409 (default 1); `limit` 1–100 (default 10) |
| Search | Pada judul **atau penulis**, tidak peka huruf besar/kecil, cocok sebagian; `%`, `_`, dan `\` dicari apa adanya (bukan wildcard) |
| Sort | `newest` (bawaan, terbaru dibuat lebih dulu), `title` (judul A–Z), `author` (penulis A–Z, lalu judul A–Z), `finished` (terakhir selesai dibaca lebih dulu, buku tanpa tanggal selesai paling akhir), atau `rating` (rating tertinggi lebih dulu, buku tanpa rating paling akhir); huruf besar/kecil tidak membedakan urutan pada collation bawaan PostgreSQL; nilai lain atau kosong ditolak (400) |
| Tanggal baca | `startedOn` dan `finishedOn` berupa tanggal tanpa jam (`YYYY-MM-DD`) atau `null`, dari 1 Januari 1900 sampai hari ini, dan sesuai status (§7 butir 11) |
| Rating | Bilangan bulat 1–5, atau `null` |
| Catatan | Maks. 2000 karakter. Spasi dan baris kosong di awal/akhir dihapus, baris baru di tengah dipertahankan. Teks kosong ditolak; `null` mengosongkannya |
| Tahun terbit | Bilangan bulat 1000 sampai tahun depan, atau `null` |
| Jumlah halaman | Bilangan bulat 1–99999, atau `null` |
| ISBN | ISBN-10 atau ISBN-13 (diawali 978 atau 979) dengan angka kontrol yang benar, atau `null`; disimpan tanpa tanda hubung dan spasi, dalam bentuk yang diisi (ISBN-10 tidak diubah menjadi ISBN-13) |
| Karakter NUL | Dibuang dari nama, email, judul, penulis, catatan, pencarian, dan isi CSV, karena PostgreSQL tidak bisa menyimpannya |
| Filter tahun | `finishedYear` bilangan bulat 1900–9999; hanya buku yang selesai dibaca pada tahun itu |
| Filter kategori | `categoryId` berupa UUID, atau `none` untuk buku tanpa kategori; nilai lain ditolak (400) |
| Filter judul dan penulis | `title` dan `author` dicocokkan seluruhnya (bukan sebagian seperti Search), tidak peka huruf besar/kecil; spasi di awal/akhir dihapus; tidak boleh kosong; maks. 200 dan 150 karakter; `%`, `_`, dan `\` dicocokkan apa adanya |
| `categoryId` buku | Harus UUID kategori yang ada, atau kosong/`null` |
| Ubah dan hapus banyak buku | `ids` berisi 1–5.000 UUID, dan ID yang berulang dihitung sekali; buku yang tidak ada atau milik pengguna lain dilewati, bukan ditolak. Ubah menerima `status`, `categoryId` (UUID atau `null`), atau keduanya; tanpa keduanya ditolak (400) |
| Field tidak dikenal | Ditolak (400), termasuk `userId` dari frontend |
| Ekspor CSV | Seluruh koleksi, buku paling lama dulu; kolom `Judul, Penulis, Status, Kategori, Tanggal mulai, Tanggal selesai, Rating, Tahun terbit, Jumlah halaman, ISBN, Catatan, Ditambahkan, Terakhir diubah`; status berlabel Indonesia; ISBN ditulis dengan satu tanda hubung agar tetap berupa teks di Excel; UTF-8 dengan BOM, pemisah koma |
| Impor CSV | Kolom wajib `Judul` dan `Penulis` (juga `Title`/`Author`); `Status` (label Indonesia atau kode), `Kategori` (nama), `Tanggal mulai`, `Tanggal selesai`, `Rating`, `Tahun terbit`, `Jumlah halaman`, `ISBN`, dan `Catatan` opsional; kolom lain diabaikan; tanggal ditulis `YYYY-MM-DD` atau format spreadsheet (`17/01/2026`, `1/17/2026`), dan tanggal yang bisa berarti dua hari berbeda ditolak; pemisah `,` atau `;`; maks. 500 buku per file. Setiap baris divalidasi seperti tambah buku; satu baris salah membatalkan seluruh impor dan pesan error menyebut nomor barisnya. Buku dengan judul dan penulis sama (tidak peka huruf besar/kecil) dengan koleksi atau baris sebelumnya dilewati; impor tidak memperbarui buku yang sudah ada. Body request maks. 2 MB |

### 8.3 Data Persistence
Data harus tersimpan secara persisten pada PostgreSQL.

## 9. API Scope

Base path: `/api/v1` (lokal: `http://localhost:3001/api/v1`)

Detail request, response, dan error setiap endpoint ada di `docs/API-CONTRACT.md`. Endpoint kategori juga membutuhkan login (dikonfirmasi tim 2026-11-15, GitHub issue #11: kategori hanya dipakai di form buku dan tidak dibutuhkan sebelum login).

### Authentication
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `PATCH /auth/me`
- `POST /auth/change-password`
- `POST /auth/delete-account`

### Books
- `POST /books`
- `GET /books`
- `GET /books/stats`
- `GET /books/export`
- `POST /books/import`
- `POST /books/bulk-update`
- `POST /books/bulk-delete`
- `GET /books/:id`
- `PATCH /books/:id`
- `DELETE /books/:id`

### Categories
- `GET /categories`

### Books Query Parameters
- `page`
- `limit`
- `search`
- `title`
- `author`
- `status`
- `categoryId`
- `finishedYear`
- `sort`

## 10. Out of Scope

- Dashboard lanjutan (grafik tren waktu, riwayat membaca, target baca). Ringkasan statistik sederhana **masuk scope** sejak v1.2 — lihat §4.4. Satu tanggal mulai dan selesai per buku serta jumlah buku selesai per tahun masuk scope sejak v1.10 — lihat §4.6; riwayat membaca ulang buku yang sama tetap di luar scope.
- Peminjaman dan pengembalian.
- Denda.
- Admin dan librarian roles.
- Payment gateway.
- Social login.
- Upload PDF dan ebook reader.
- Realtime dan WebSocket.
- Rekomendasi buku.
- Refresh token.
- Lupa password dan ganti email, karena keduanya membutuhkan layanan email.
- CRUD kategori oleh pengguna.
- Multi-domain management.

**Workshop note:** Dokumen workshop mencantumkan dashboard sederhana sebagai tambahan pada halaman 7. Semula tim mengecualikannya; pada 2026-11-14 mentor mengonfirmasi bahwa dashboard sederhana diminta, sehingga statistik dimasukkan ke scope (§4.4): backend menyediakan `GET /books/stats`, tampilan dashboard dikerjakan frontend.

## 11. User Flow

1. Pengguna membuka aplikasi.
2. Pengguna melakukan register jika belum mempunyai akun.
3. Pengguna login.
4. Frontend mengakses endpoint privat menggunakan JWT.
5. Pengguna melihat daftar buku dan ringkasan koleksi (dashboard).
6. Pengguna dapat menambahkan buku, dan diperingatkan bila buku itu sudah ada di koleksinya.
7. Pengguna dapat mengubah atau menghapus buku, satu per satu atau banyak sekaligus.
8. Pengguna dapat mencari dan memfilter koleksi, juga dengan memilih angka di dashboard.
9. Pengguna dapat memperbarui status membaca; tanggal mulai dan selesai terisi otomatis dan bisa dikoreksi.
10. Pengguna dapat memberi rating, menulis catatan, dan mencatat tahun terbit, jumlah halaman, serta ISBN.
11. Pengguna dapat mengekspor koleksi ke file CSV dan mengimpor buku dari file CSV.
12. Pengguna dapat mencetak daftar buku sebagai laporan atau menyimpannya sebagai PDF.
13. Pengguna dapat mengganti nama dan password, atau menghapus akunnya, di halaman Akun.
14. Pengguna logout dan frontend menghapus token.

## 12. Definition of Done

Status per 2026-12-25 (bukti: `docs/IMPLEMENTATION-LOG.md`):

- [x] Register berhasil.
- [x] Login menghasilkan JWT.
- [x] Current user dapat diakses.
- [x] Endpoint privat dilindungi.
- [x] CRUD buku berjalan.
- [x] Kepemilikan data diterapkan.
- [x] Kategori global tersedia.
- [x] Search berjalan. *(judul atau penulis sejak v1.7)*
- [x] Filter berjalan.
- [x] Pagination berjalan.
- [x] Urutan daftar buku (terbaru, judul, penulis) berjalan. *(v1.7)*
- [x] Ekspor dan impor CSV berjalan. *(v1.8)*
- [x] Tema terang, gelap, dan ikuti perangkat berjalan. *(v1.9)*
- [x] Tanggal mulai dan selesai baca tersimpan, bisa dikoreksi, dan dihitung per tahun. *(v1.10)*
- [x] Daftar buku bisa dicetak sebagai laporan A4 atau disimpan sebagai PDF. *(v1.10)*
- [x] Nama dan password bisa diganti, dan akun bisa dihapus beserta bukunya. *(v1.11)*
- [x] Rating, catatan, tahun terbit, jumlah halaman, dan ISBN tersimpan, bisa dikosongkan lagi, dan ikut diekspor serta diimpor. *(v1.12)*
- [x] Filter tanpa kategori, jumlah buku per halaman, angka dashboard yang membuka daftarnya, dan peringatan buku ganda berjalan. *(v1.13)*
- [x] Status dan kategori banyak buku bisa diubah sekaligus, dan banyak buku bisa dihapus sekaligus. *(v1.14)*
- [x] Statistik koleksi tersedia (`GET /books/stats`) dan ditampilkan di halaman `/dashboard`.
- [x] Logout menghapus token.
- [x] Data tersimpan di PostgreSQL.
- [x] Frontend terintegrasi dengan backend.
- [x] README menjelaskan instalasi dan penggunaan (`README.md`, `backend/README.md`, `frontend/README.md`).
- [ ] Demo utama dapat dilakukan.

## 13. Team Responsibility

### Panji
- Team Lead
- Backend Developer
- Database Developer
- Integration Developer

### X
- Frontend Developer

Pembagian lebih rinci terdapat dalam `JOBDESK-PANJI.md` dan dokumen jobdesk frontend yang akan dibuat kemudian.

## 14. Dokumen Terkait

| Dokumen | Isi |
|---|---|
| `docs/API-CONTRACT.md` | Kontrak REST API (request, response, error) |
| `docs/IMPLEMENTATION-LOG.md` | Riwayat implementasi, verifikasi, dan keputusan teknis |
| `docs/JOBDESK-PANJI.md` | Tanggung jawab backend, database, dan integrasi |
| `backend/README.md` | Instalasi dan penggunaan backend |

## 15. Riwayat Revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-11-13 | Baseline awal |
| 1.1 | 2026-11-13 | Menambahkan keputusan implementasi backend: versi stack, kategori seed, default status, perilaku relasi (§6.4), rincian validasi/pagination/search (§8.2), base URL lokal dan proteksi endpoint kategori (§9), status Definition of Done. Scope fitur tidak berubah |
| 1.2 | 2026-11-14 | §8.2: nama di-trim sebelum validasi (bug nama berisi spasi saja ditutup). Statistik dashboard sederhana masuk scope atas konfirmasi mentor: §4.4 FR-14, `GET /books/stats` di §9, §10 dan workshop note diperbarui, §11 dan §12 disesuaikan |
| 1.3 | 2026-11-15 | §4.3: daftar kategori final (6 kategori, issue #11) dan akses kategori wajib login; paragraf daftar kategori yang tersisip keliru di bawah §4.4 pada v1.2 dikembalikan ke §4.3. §9: proteksi JWT `GET /categories` dikonfirmasi tim. Audit dokumen: §2 menyebut unit test, tanggal status §12 diperbarui |
| 1.4 | 2026-11-17 | §8.2 (hasil audit kode, issue #22): email di-trim sebelum validasi, batas atas `page`, karakter `%`/`_`/`\` pada search dicari apa adanya. Scope fitur tidak berubah |
| 1.5 | 2026-11-17 | §8.2: batas atas `page` menjadi 90071992547409 (hasil review PR #24: offset ke database selalu tepat). Scope fitur tidak berubah |
| 1.6 | 2026-11-17 | §8.1: rate limiting login dan register per IP (issue #14; sebelumnya dicatat di luar scope). Fitur produk tidak berubah |
| 1.7 | 2026-12-19 | Fitur baru atas permintaan Team Lead: FR-10 pencarian juga berdasarkan penulis, FR-15 urutan daftar buku (terbaru, judul A–Z, penulis A–Z); §8.2 aturan `sort`; §9 query parameter `sort`; §12 item DoD urutan |
| 1.8 | 2026-12-19 | Fitur baru atas permintaan Team Lead: FR-16 ekspor koleksi ke CSV dan FR-17 impor buku dari CSV (duplikat dilewati); §8.1 perlindungan formula pada file ekspor; §8.2 aturan ekspor dan impor; §9 endpoint `GET /books/export` dan `POST /books/import`; §11 langkah alur; §12 item DoD |
| 1.9 | 2026-12-19 | Fitur baru atas permintaan Team Lead: §4.5 FR-18 pilihan tema terang, gelap, atau mengikuti perangkat (frontend saja, tanpa perubahan API); §12 item DoD |
| 1.10 | 2026-12-24 | Fitur baru atas permintaan Team Lead: §4.6 FR-19 tanggal mulai dan selesai baca, dan FR-20 laporan cetak bergaya invoice tanpa harga; FR-11 filter tahun selesai, FR-14 jumlah selesai tahun ini, FR-15 urutan terakhir selesai; §6.2 dua kolom baru; §7 butir 11; §8.2 aturan tanggal, filter tahun, dan CSV; §9 query parameter `finishedYear`; §10 batas riwayat membaca; §11 langkah alur; §12 dua item DoD |
| 1.11 | 2026-12-24 | Fitur baru atas permintaan Team Lead: §4.7 FR-21 ganti nama, FR-22 ganti password, dan FR-23 hapus akun beserta bukunya; §6.1 `tokenVersion`; §6.4 hapus user; §7 butir 12 dan Logout Rule; §8.1 rate limiting untuk ganti password dan hapus akun, dan token lama tidak berlaku setelah password diganti; §8.2 aturan ganti password dan hapus akun; §9 tiga endpoint; §10 lupa password dan ganti email; §11 langkah alur; §12 item DoD |
| 1.12 | 2026-12-25 | Fitur baru atas permintaan Team Lead: §4.8 FR-24 rating dan catatan, dan FR-25 tahun terbit, jumlah halaman, dan ISBN; FR-15 urutan rating tertinggi; §4.6 rating di laporan cetak; §6.2 lima kolom baru; §7 butir 13; §8.1 catatan ikut dilindungi dari formula; §8.2 aturan data baru, karakter NUL, dan kolom CSV; §11 langkah alur; §12 item DoD |
| 1.13 | 2026-12-25 | Fitur baru atas permintaan Team Lead: §4.9 FR-26 peringatan buku ganda dan FR-27 jumlah buku per halaman; FR-11 filter tanpa kategori; FR-14 angka dashboard membuka daftar bukunya; §8.2 aturan filter kategori, judul, dan penulis; §9 query parameter `title` dan `author`; §11 langkah alur; §12 item DoD |
| 1.14 | 2026-12-25 | Fitur baru atas permintaan Team Lead: §4.10 FR-28 ubah dan FR-29 hapus banyak buku sekaligus; §4.6 pengecualian pengisian tanggal otomatis; §8.2 aturan `ids`; §9 dua endpoint; §11 langkah alur; §12 item DoD |
