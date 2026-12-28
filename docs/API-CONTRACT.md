# API Contract
# Personal Library Management — Backend REST API

**Status:** Lengkap untuk scope PRD v1.14 — diperbarui setiap kali endpoint berubah.
**Pemilik:** Panji (Backend). Perubahan kontrak wajib diinformasikan ke Frontend Developer.

Setiap endpoint di dokumen ini sudah **diimplementasikan dan lolos uji** koleksi Bruno (`backend/bruno/`, 202 request / 336 tes) dan e2e test (`npm run test:e2e`, 163 tes), kecuali ditandai lain; unit dan e2e test juga berjalan otomatis di CI (GitHub Actions) pada setiap pull request. Unit test (`npm test`, 299 tes) mencakup ganti nama, ganti password, dan hapus akun (§2.5–§2.7), aturan tanggal baca, rating, catatan, dan data terbitan (§4.2), logika `GET /books/stats`, pencarian, filter tahun, kategori, judul, dan penulis, serta urutan `GET /books` (§4.4), pembacaan dan penulisan CSV (§4.9, §4.10), perubahan dan penghapusan banyak buku (§4.11, §4.12), konfigurasi `JWT_EXPIRES_IN` dan rate limiting (§2.4), validasi token (§1.3), normalisasi email, batas `page`, dan pemetaan error database (§1.5).

---

## 1. Konvensi Umum

### 1.1 Base URL

| Lingkungan | Base URL |
|---|---|
| Lokal | `http://localhost:3001/api/v1` |

Semua path di bawah ini **relatif terhadap base URL**. Contoh: `POST /auth/register` → `POST http://localhost:3001/api/v1/auth/register`.

Path di luar `/api/v1` tidak dilayani dan mengembalikan 404 berupa HTML bawaan Express (bukan JSON). Path di bawah `/api/v1` yang tidak terdaftar — termasuk `GET /api/v1` itu sendiri — mengembalikan 404 berformat JSON (§1.5). Pastikan frontend selalu memakai base URL di atas.

### 1.2 Format

- Request dan response memakai JSON: header `Content-Type: application/json`. Satu-satunya pengecualian: `GET /books/export` mengirim file CSV (§4.9).
- Body JSON maksimal **2 MB**; body yang lebih besar ditolak `413` dengan `message` `"request entity too large"`.
- Waktu (`createdAt`, `updatedAt`) dalam format ISO 8601 UTC, mis. `"2026-11-13T08:15:30.123Z"`.
- Tanggal baca (`startedOn`, `finishedOn`) hanya berupa tanggal, tanpa jam dan zona waktu: `YYYY-MM-DD`, mis. `"2026-11-13"`. Tampilkan apa adanya; jangan diubah ke zona waktu lokal, karena bisa bergeser satu hari.
- ID memakai UUID.
- Karakter NUL (`\u0000`) dibuang dari nama, email, judul, penulis, catatan, `search`, dan isi CSV sebelum validasi, karena PostgreSQL tidak bisa menyimpannya.

### 1.3 Autentikasi

Endpoint bertanda 🔒 membutuhkan header:

```
Authorization: Bearer <accessToken>
```

- `accessToken` didapat dari response register atau login.
- Masa berlaku token default **1 hari** (`JWT_EXPIRES_IN`; angka tanpa satuan berarti detik). Tidak ada refresh token.
- Token ditandatangani dengan algoritma **HS256**. Token yang ditandatangani dengan algoritma lain ditolak `401`, walaupun secret-nya sama.
- **Logout** dilakukan di frontend dengan menghapus token yang disimpan. Tidak ada endpoint logout (PRD §7, Logout Rule).
- Token hilang, rusak, palsu, kedaluwarsa, diterbitkan sebelum password terakhir diganti (§2.6), atau milik akun yang sudah dihapus (§2.7) → `401` di **semua** endpoint 🔒. Setiap request memeriksa user dan versi tokennya di database (GitHub issue #15).

### 1.4 CORS

Origin yang diizinkan diatur lewat `CORS_ORIGIN` (default `http://localhost:3000`). Request dari origin lain diblokir oleh browser.

### 1.5 Format Error

Semua error memakai format bawaan NestJS:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["email must be an email", "password must be longer than or equal to 8 characters"]
}
```

| Field | Keterangan |
|---|---|
| `statusCode` | Kode HTTP |
| `error` | Nama status HTTP (bisa tidak ada pada 401 dari guard) |
| `message` | **Array of string** untuk error validasi DTO; **string** untuk error lain |

Frontend sebaiknya menangani `message` sebagai string **atau** array.

| Status | Kapan |
|---|---|
| `200 OK` | Berhasil (GET, login, PATCH, DELETE, impor CSV, ganti password, hapus akun) |
| `201 Created` | Resource baru dibuat (register, tambah buku) |
| `400 Bad Request` | Input tidak valid, field tidak dikenal, ID bukan UUID, data terkait tidak ada, password saat ini salah (§2.6, §2.7) |
| `401 Unauthorized` | Belum login, token tidak berlaku (§1.3), atau email/password salah saat login |
| `404 Not Found` | Resource tidak ada atau bukan milik user |
| `409 Conflict` | Data bentrok (email sudah terdaftar) |
| `413 Payload Too Large` | Body JSON lebih dari 2 MB (§1.2) |
| `429 Too Many Requests` | Terlalu banyak percobaan login, register, ganti password, atau hapus akun dalam satu menit (§2.4) |
| `500 Internal Server Error` | Kesalahan server yang tidak terduga |

Error database yang dikenali tetapi tidak ditangani endpoint secara khusus **tidak** dikembalikan sebagai 500. Pesan khusus endpoint (mis. `"Email sudah terdaftar"`, `"Buku tidak ditemukan"`) tetap didahulukan; sisanya memakai pesan umum:

| Kondisi | Status | `message` |
|---|---|---|
| Data unik bentrok | 409 | `"Data sudah ada"` |
| Data terkait (foreign key) tidak ada | 400 | `"Data terkait tidak ditemukan"` |
| Record yang dibutuhkan tidak ditemukan | 404 | `"Data tidak ditemukan"` |

### 1.6 Field Tidak Dikenal

Body yang memuat field di luar yang didokumentasikan **ditolak dengan 400** (`property <nama> should not exist`). Contoh: mengirim `userId` saat register.

---

## 2. Auth

### 2.1 `POST /auth/register`

Membuat akun baru dan langsung mengembalikan token (user tidak perlu login ulang).

**Request body**

| Field | Tipe | Aturan |
|---|---|---|
| `name` | string | Wajib, maks. 100 karakter. Spasi di awal/akhir dihapus **sebelum validasi**, sehingga nama kosong atau hanya berisi spasi ditolak 400 (`name should not be empty`) dan nama tersimpan tanpa spasi berlebih |
| `email` | string | Wajib, format email valid, maks. 255 karakter. Spasi di awal/akhir dihapus **sebelum validasi**. Disimpan dalam huruf kecil |
| `password` | string | Wajib, 8–72 karakter **dan** maks. 72 byte UTF-8 (batas bcrypt) |

```json
{
  "name": "Panji",
  "email": "panji@example.com",
  "password": "password123"
}
```

**Response `201 Created`**

```json
{
  "message": "Registrasi berhasil",
  "user": {
    "id": "6f1c2b8e-1d2a-4c3b-9e8f-0a1b2c3d4e5f",
    "name": "Panji",
    "email": "panji@example.com",
    "createdAt": "2026-11-13T08:15:30.123Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error**

| Status | Kondisi | `message` |
|---|---|---|
| 400 | Validasi DTO gagal / field tidak dikenal | array pesan validasi |
| 400 | Password > 72 byte | `"Password melebihi batas ukuran yang didukung"` |
| 409 | Email sudah terdaftar (tidak peka huruf besar/kecil) | `"Email sudah terdaftar"` |
| 429 | Melebihi batas percobaan register (§2.4) | `"Terlalu banyak percobaan. Coba lagi nanti."` |

### 2.2 `POST /auth/login`

**Request body**

| Field | Tipe | Aturan |
|---|---|---|
| `email` | string | Wajib, format email valid. Spasi di awal/akhir dihapus sebelum validasi. Tidak peka huruf besar/kecil |
| `password` | string | Wajib, maks. 72 karakter |

```json
{
  "email": "panji@example.com",
  "password": "password123"
}
```

**Response `200 OK`** — bentuk sama dengan register:

```json
{
  "message": "Login berhasil",
  "user": {
    "id": "6f1c2b8e-1d2a-4c3b-9e8f-0a1b2c3d4e5f",
    "name": "Panji",
    "email": "panji@example.com",
    "createdAt": "2026-11-13T08:15:30.123Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error**

| Status | Kondisi | `message` |
|---|---|---|
| 400 | Validasi DTO gagal | array pesan validasi |
| 401 | Email tidak terdaftar **atau** password salah | `"Email atau password salah"` (sengaja sama) |
| 429 | Melebihi batas percobaan login (§2.4) | `"Terlalu banyak percobaan. Coba lagi nanti."` |

### 2.3 `GET /auth/me` 🔒

Mengembalikan data user yang sedang login. Cocok dipanggil saat aplikasi dibuka untuk mengecek apakah token tersimpan masih berlaku.

**Response `200 OK`**

```json
{
  "id": "6f1c2b8e-1d2a-4c3b-9e8f-0a1b2c3d4e5f",
  "name": "Panji",
  "email": "panji@example.com",
  "createdAt": "2026-11-13T08:15:30.123Z"
}
```

**Error**

| Status | Kondisi |
|---|---|
| 401 | Token tidak ada atau tidak berlaku lagi (§1.3) |

### 2.4 Rate Limiting

Empat endpoint yang menerima password dibatasi **per IP**: `POST /auth/login`, `POST /auth/register`, `POST /auth/change-password`, dan `POST /auth/delete-account`. Batasnya `AUTH_RATE_LIMIT_PER_MINUTE` request per menit (default **5**), dihitung **terpisah** untuk setiap endpoint. Request yang ditolak karena validasi atau password salah tetap dihitung. Pada ganti password dan hapus akun, request tanpa token yang berlaku dijawab 401 dan tidak dihitung.

Request yang melebihi batas dijawab:

```json
{
  "statusCode": 429,
  "message": "Terlalu banyak percobaan. Coba lagi nanti."
}
```

dengan header `Retry-After` (detik sampai boleh mencoba lagi). Frontend sebaiknya menampilkan pesan ini dan tidak mencoba ulang otomatis. Endpoint lain (termasuk `GET /auth/me`) tidak dibatasi.

Header `Retry-After` diizinkan lewat CORS (`Access-Control-Expose-Headers: Retry-After`), sehingga JavaScript di browser bisa membacanya. Frontend memakainya untuk menampilkan berapa detik lagi pengguna boleh mencoba.

### 2.5 `PATCH /auth/me` 🔒

Mengganti nama user yang sedang login. Email tidak bisa diganti. Token yang sedang dipakai tetap berlaku.

**Request body**

| Field | Tipe | Aturan |
|---|---|---|
| `name` | string | Wajib, maks. 100 karakter. Spasi di awal/akhir dihapus sebelum validasi, sama dengan register (§2.1) |

```json
{
  "name": "Nama Baru"
}
```

**Response `200 OK`** — data user yang sudah diperbarui, bentuk sama dengan `GET /auth/me`:

```json
{
  "id": "6f1c2b8e-1d2a-4c3b-9e8f-0a1b2c3d4e5f",
  "name": "Nama Baru",
  "email": "panji@example.com",
  "createdAt": "2026-11-13T08:15:30.123Z"
}
```

**Error**

| Status | Kondisi | `message` |
|---|---|---|
| 400 | Nama kosong atau terlalu panjang, atau ada field selain `name` (mis. `email`) | array pesan validasi |
| 401 | Token tidak ada atau tidak berlaku lagi (§1.3) | `"Unauthorized"` |

### 2.6 `POST /auth/change-password` 🔒

Mengganti password user yang sedang login. **Semua token akun ini yang sudah diterbitkan langsung tidak berlaku**, termasuk token yang dipakai di request ini, sehingga semua perangkat harus login lagi. Dibatasi per IP (§2.4).

**Request body**

| Field | Tipe | Aturan |
|---|---|---|
| `currentPassword` | string | Wajib, maks. 72 karakter |
| `newPassword` | string | Wajib, 8–72 karakter **dan** maks. 72 byte UTF-8, sama dengan register. Harus berbeda dari `currentPassword` |

```json
{
  "currentPassword": "password123",
  "newPassword": "password-baru-456"
}
```

**Response `200 OK`**

```json
{
  "message": "Password berhasil diganti"
}
```

Response tidak memuat token baru. Frontend menghapus token yang tersimpan, lalu membawa pengguna ke halaman login.

**Error**

| Status | Kondisi | `message` |
|---|---|---|
| 400 | Validasi DTO gagal / field tidak dikenal | array pesan validasi |
| 400 | Password baru > 72 byte | `"Password melebihi batas ukuran yang didukung"` |
| 400 | Password baru sama dengan password saat ini | `"Password baru harus berbeda dari password saat ini"` |
| 400 | Password saat ini salah | `"Password saat ini salah"` |
| 401 | Token tidak ada atau tidak berlaku lagi (§1.3) | `"Unauthorized"` |
| 429 | Melebihi batas percobaan (§2.4) | `"Terlalu banyak percobaan. Coba lagi nanti."` |

Password saat ini yang salah dijawab **400, bukan 401**, karena sesi pengguna masih berlaku dan frontend memperlakukan 401 sebagai sesi yang berakhir. Ulangan password baru diperiksa di frontend dan tidak dikirim.

### 2.7 `POST /auth/delete-account` 🔒

Menghapus akun user yang sedang login beserta **seluruh bukunya**. Langsung permanen dan tidak bisa dibatalkan. Dibatasi per IP (§2.4). Memakai `POST`, bukan `DELETE`, karena password dikirim di body dan body pada `DELETE` tidak selalu diteruskan oleh proxy atau library HTTP.

**Request body**

| Field | Tipe | Aturan |
|---|---|---|
| `currentPassword` | string | Wajib, maks. 72 karakter |

```json
{
  "currentPassword": "password123"
}
```

**Response `200 OK`**

```json
{
  "message": "Akun berhasil dihapus"
}
```

Semua token akun itu langsung tidak berlaku. Email yang sama boleh didaftarkan lagi sebagai akun baru tanpa buku.

**Error**

| Status | Kondisi | `message` |
|---|---|---|
| 400 | Validasi DTO gagal / field tidak dikenal | array pesan validasi |
| 400 | Password saat ini salah (bukan 401, lihat §2.6) | `"Password saat ini salah"` |
| 401 | Token tidak ada atau tidak berlaku lagi (§1.3) | `"Unauthorized"` |
| 429 | Melebihi batas percobaan (§2.4) | `"Terlalu banyak percobaan. Coba lagi nanti."` |

---

## 3. Categories

Kategori bersifat **global**: daftar yang sama untuk semua user, disediakan lewat seed database (`npm run db:seed`). User tidak dapat membuat, mengubah, atau menghapus kategori.

Daftar **final** (disepakati tim 2026-11-15, GitHub issue #11; PRD §4.3): `Fiction`, `Science`, `Technology`, `History`, `Education`, `Other`. Perubahan daftar ini adalah perubahan kontrak dan wajib diinformasikan ke Frontend Developer.

### 3.1 `GET /categories` 🔒

**Wajib login** (keputusan tim, issue #11). Kategori hanya dibutuhkan di form buku, sehingga frontend memanggil endpoint ini **setelah** user login. Tidak ada akses kategori sebelum login.

**Response `200 OK`** — array, diurutkan berdasarkan `name` (A–Z):

```json
[
  { "id": "0b6f1f0e-8d2c-4c8a-9a4e-3f1d2c5b7a90", "name": "Education" },
  { "id": "5d1e7c3a-2b4f-4e6d-8c9a-1f2e3d4c5b6a", "name": "Fiction" },
  { "id": "9a8b7c6d-5e4f-4a3b-2c1d-0e9f8a7b6c5d", "name": "History" },
  { "id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d", "name": "Other" },
  { "id": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e", "name": "Science" },
  { "id": "3c4d5e6f-7a8b-4c9d-0e1f-2a3b4c5d6e7f", "name": "Technology" }
]
```

ID di atas hanya contoh; ID sebenarnya dibuat saat seed dan berbeda di setiap database. Frontend harus mengambil ID dari endpoint ini, bukan menulisnya secara hard-code.

**Error**

| Status | Kondisi |
|---|---|
| 401 | Token tidak ada atau tidak valid |

## 4. Books

Semua endpoint buku 🔒 membutuhkan login. Setiap user **hanya** dapat melihat dan mengelola bukunya sendiri; pemilik buku ditentukan dari token, bukan dari body request.

Buku milik user lain diperlakukan **sama dengan buku yang tidak ada** (`404`, atau dilewati di §4.11 dan §4.12), sehingga frontend tidak bisa mengetahui keberadaan buku user lain.

### 4.1 Objek Book

```json
{
  "id": "a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607",
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "status": "READING",
  "startedOn": "2026-11-13",
  "finishedOn": null,
  "rating": 4,
  "notes": "Contoh refactoring terbaik ada di bab 14.",
  "publishedYear": 2008,
  "pageCount": 464,
  "isbn": "9780132350884",
  "categoryId": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e",
  "category": { "id": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e", "name": "Science" },
  "createdAt": "2026-11-13T08:20:00.000Z",
  "updatedAt": "2026-11-13T08:25:00.000Z"
}
```

| Field | Tipe | Keterangan |
|---|---|---|
| `status` | enum | `WANT_TO_READ` (ingin dibaca), `READING` (sedang dibaca), `COMPLETED` (selesai) |
| `startedOn` | tanggal \| `null` | Tanggal mulai dibaca (`YYYY-MM-DD`), `null` bila belum diisi. Selalu `null` untuk `WANT_TO_READ` |
| `finishedOn` | tanggal \| `null` | Tanggal selesai dibaca, `null` bila belum diisi. Hanya bisa terisi untuk `COMPLETED` |
| `rating` | integer \| `null` | Rating 1–5, `null` bila belum diberi |
| `notes` | string \| `null` | Catatan pribadi; bisa memuat baris baru (`\n`). Tampilkan sebagai teks biasa |
| `publishedYear` | integer \| `null` | Tahun terbit |
| `pageCount` | integer \| `null` | Jumlah halaman |
| `isbn` | string \| `null` | 10 atau 13 karakter tanpa tanda hubung. Karakter terakhir ISBN-10 bisa berupa `X` |
| `categoryId` | UUID \| `null` | `null` bila buku tanpa kategori |
| `category` | object \| `null` | `{ id, name }` kategori, atau `null` |

`userId` tidak disertakan di response.

### 4.2 Aturan Validasi Body

| Field | Create | Update | Aturan |
|---|---|---|---|
| `title` | Wajib | Opsional | String, tidak kosong setelah spasi awal/akhir dihapus, maks. 200 karakter. Spasi awal/akhir otomatis dihapus |
| `author` | Wajib | Opsional | String, tidak kosong, maks. 150 karakter. Spasi awal/akhir otomatis dihapus |
| `status` | Opsional (default `WANT_TO_READ`) | Opsional | Salah satu nilai enum; bila dikirim tidak boleh `null` |
| `startedOn` | Opsional | Opsional | Tanggal `YYYY-MM-DD` yang benar-benar ada, atau `null`. Hanya untuk `READING` dan `COMPLETED`; dari 1 Januari 1900 sampai hari ini |
| `finishedOn` | Opsional | Opsional | Sama seperti `startedOn`, tetapi hanya untuk `COMPLETED` dan tidak boleh sebelum `startedOn` |
| `rating` | Opsional | Opsional | Bilangan bulat 1–5, atau `null` |
| `notes` | Opsional | Opsional | String, tidak kosong setelah spasi awal/akhir dihapus, maks. 2000 karakter, atau `null`. Baris baru di tengah dipertahankan |
| `publishedYear` | Opsional | Opsional | Bilangan bulat 1000 sampai tahun depan, atau `null` |
| `pageCount` | Opsional | Opsional | Bilangan bulat 1–99999, atau `null` |
| `isbn` | Opsional | Opsional | String ISBN-10, atau ISBN-13 yang diawali 978 atau 979, dengan angka kontrol yang benar, atau `null`. Tanda hubung dan spasi dihapus |
| `categoryId` | Opsional | Opsional | UUID kategori yang ada (dari `GET /categories`), atau `null` untuk tanpa kategori. String kosong `""` ditolak 400 (`categoryId must be a UUID`) |

- Pada **create**, `status` boleh tidak dikirim (default `WANT_TO_READ`), tetapi `"status": null` ditolak 400 (`status must be one of the following values: WANT_TO_READ, READING, COMPLETED`).
- Pada **update**, field yang tidak dikirim tidak berubah. `title`, `author`, dan `status` **tidak boleh `null`**. Kirim `"categoryId": null` untuk menghapus kategori dari buku.
- Field lain (termasuk `userId`) ditolak dengan 400.

**Tanggal baca**

- API **tidak pernah mengisi tanggal sendiri**. Buku boleh berstatus `COMPLETED` tanpa tanggal; frontend yang mengirim tanggal hari ini (menurut jam pengguna) saat status diganti.
- Tanggal diperiksa terhadap status dan tanggal **hasil akhirnya**, yaitu data tersimpan digabung dengan field yang dikirim. Contoh: `finishedOn` pada buku `READING` ditolak, kecuali request yang sama juga mengirim `"status": "COMPLETED"`.
- Bila `status` diubah tanpa mengirim tanggal, tanggal yang tidak lagi berlaku **dihapus**: ke `READING` menghapus `finishedOn`, ke `WANT_TO_READ` menghapus keduanya. Tanggal yang masih berlaku tetap. Kirim `null` untuk menghapus satu tanggal.
- "Hari ini" memakai tanggal di zona waktu paling awal di dunia (UTC+14), sehingga tanggal lokal pengguna di mana pun tidak pernah ditolak.

| Pesan 400 (`message` berupa array) | Penyebab |
|---|---|
| `startedOn must be a valid date in YYYY-MM-DD format` (juga `finishedOn`) | Format lain (`17/01/2026`, `2026-01-17T00:00:00Z`, `""`) atau tanggal yang tidak ada (`2026-02-30`) |
| `Tanggal mulai hanya untuk buku yang sedang atau selesai dibaca` | `startedOn` pada `WANT_TO_READ` |
| `Tanggal selesai hanya untuk buku yang selesai dibaca` | `finishedOn` pada `WANT_TO_READ` atau `READING` |
| `Tanggal mulai harus antara 1 Januari 1900 dan hari ini` (juga `Tanggal selesai`) | Di luar rentang |
| `Tanggal selesai tidak boleh sebelum tanggal mulai` | Urutan terbalik; tanggal yang sama boleh |

**Rating, catatan, dan data terbitan**

- Kelimanya tidak bergantung pada `status`. Mengubah `status` tidak pernah menghapusnya; kirim `null` untuk mengosongkannya.
- `isbn` disimpan dalam bentuk yang dikirim: `"978-979-3062-79-2"` menjadi `"9789793062792"`, `"0-8044-2957-x"` menjadi `"080442957X"`, dan ISBN-10 tidak diubah menjadi ISBN-13. Dua buku boleh memiliki ISBN yang sama.
- "Tahun depan" dihitung dari zona waktu paling awal di dunia (UTC+14), sama seperti tanggal baca.

| Pesan 400 (`message` berupa array) | Penyebab |
|---|---|
| `rating must be an integer number` (juga `pageCount`) | Bukan bilangan bulat, mis. `4.5` atau `"5"`. Dua pesan batas di bawah bisa ikut muncul |
| `rating must not be less than 1`, `rating must not be greater than 5` | Di luar 1–5 |
| `pageCount must not be less than 1`, `pageCount must not be greater than 99999` | Di luar 1–99999 |
| `publishedYear must be a year from 1000 to next year` | Bukan bilangan bulat, atau di luar rentang |
| `notes should not be empty` | `""` atau hanya berisi spasi; kirim `null` |
| `notes must be shorter than or equal to 2000 characters` | Terlalu panjang |
| `isbn must be a valid ISBN-10 or ISBN-13` | Jumlah angka, awalan, atau angka kontrolnya salah; juga `""` dan angka tanpa tanda kutip |

### 4.3 `POST /books` 🔒

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "status": "READING",
  "startedOn": "2026-11-13",
  "rating": 4,
  "isbn": "978-0-13-235088-4",
  "categoryId": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e"
}
```

**Response `201 Created`**: objek Book (§4.1).

### 4.4 `GET /books` 🔒

**Query parameter** (semua opsional, dapat digabung; filter digabung dengan logika AND)

| Parameter | Tipe | Default | Aturan |
|---|---|---|---|
| `page` | integer | `1` | 1 – 90071992547409; di luar rentang → 400 |
| `limit` | integer | `10` | 1–100 |
| `search` | string | — | Cari di **judul atau penulis**, tidak peka huruf besar/kecil, cocok sebagian (`clean` cocok dengan "Clean Code", `martin` cocok dengan "Robert C. Martin"). Karakter `%`, `_`, dan `\` dicari apa adanya (bukan wildcard). Maks. 200 karakter |
| `title` | string | — | Judul yang **sama seluruhnya**, tidak peka huruf besar/kecil. Spasi awal/akhir dihapus; teks kosong ditolak 400 (`title should not be empty`). Karakter `%`, `_`, dan `\` dicocokkan apa adanya. Maks. 200 karakter |
| `author` | string | — | Sama seperti `title`, untuk penulis. Maks. 150 karakter |
| `status` | enum | — | `WANT_TO_READ`, `READING`, atau `COMPLETED` |
| `categoryId` | UUID atau `none` | — | ID kategori, atau `none` untuk buku **tanpa kategori**. Nilai lain ditolak 400 (`categoryId must be a UUID`) |
| `finishedYear` | integer | — | Tahun selesai dibaca, 1900–9999: hanya buku dengan `finishedOn` dari 1 Januari sampai 31 Desember tahun itu. Buku tanpa `finishedOn` tidak ikut |
| `sort` | enum | `newest` | `newest` (terbaru dibuat lebih dulu), `title` (judul A–Z, lalu terbaru), `author` (penulis A–Z, lalu judul A–Z), `finished` (terakhir selesai dibaca lebih dulu, lalu terbaru dibuat; buku tanpa `finishedOn` paling akhir), atau `rating` (rating tertinggi lebih dulu, lalu terbaru dibuat; buku tanpa rating paling akhir). Nilai lain ditolak 400 (`sort must be one of the following values: newest, title, author, finished, rating`) |

Contoh: `GET /books?page=1&limit=10&search=clean&status=READING&sort=title`

Contoh memeriksa apakah sebuah buku sudah ada di koleksi: `GET /books?title=Clean%20Code&author=Robert%20C.%20Martin`. Bila `meta.total` bernilai `0`, buku itu belum ada. `POST /books` dan `PATCH /books/:id` **tidak menolak** buku dengan judul dan penulis yang sama; frontend yang memperingatkan pengguna sebelum menyimpannya (PRD §4.9).

Parameter yang tidak dipakai **jangan dikirim**. Parameter yang dikirim tanpa nilai (`title=`, `author=`, `status=`, `categoryId=`, `finishedYear=`, `page=`, `limit=`, `sort=`) ditolak 400 dengan pesan validasi per parameter; hanya `search=` kosong yang diabaikan (semua buku ditampilkan).

Urutan A–Z mengikuti collation database. Pada collation bawaan PostgreSQL (mis. `English_United States.1252` di Windows atau `en_US.utf8` di Docker), huruf besar/kecil tidak membedakan urutan: "atomic Habits" muncul sebelum "Bumi Manusia".

**Response `200 OK`** — diurutkan sesuai `sort` (bawaan: **terbaru** dibuat lebih dulu):

```json
{
  "data": [
    {
      "id": "a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607",
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "status": "READING",
      "startedOn": "2026-11-13",
      "finishedOn": null,
      "rating": 4,
      "notes": "Contoh refactoring terbaik ada di bab 14.",
      "publishedYear": 2008,
      "pageCount": 464,
      "isbn": "9780132350884",
      "categoryId": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e",
      "category": { "id": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e", "name": "Science" },
      "createdAt": "2026-11-13T08:20:00.000Z",
      "updatedAt": "2026-11-13T08:25:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

- `total`: jumlah seluruh buku yang cocok dengan filter (bukan hanya halaman ini).
- `page` melebihi `totalPages` → `200` dengan `data: []`.
- Bila tidak ada buku, `totalPages` bernilai `0`.

### 4.5 `GET /books/:id` 🔒

**Response `200 OK`**: objek Book (§4.1).

### 4.6 `PATCH /books/:id` 🔒

Kirim hanya field yang ingin diubah. Contoh menandai buku selesai dibaca:

```json
{ "status": "COMPLETED", "finishedOn": "2026-11-20" }
```

Contoh memberi rating dan mengosongkan catatan:

```json
{ "rating": 5, "notes": null }
```

**Response `200 OK`**: objek Book setelah diubah.

Mengubah `status` bisa menghapus tanggal baca (§4.2). Mengubah buku yang sudah selesai kembali ke `READING`, misalnya, menghapus `finishedOn` tanpa peringatan dari API; frontend meminta konfirmasi lebih dulu.

Untuk mengubah status atau kategori banyak buku sekaligus, lihat §4.11.

### 4.7 `DELETE /books/:id` 🔒

**Response `200 OK`**

```json
{
  "message": "Buku berhasil dihapus",
  "id": "a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607"
}
```

Untuk menghapus banyak buku sekaligus, lihat §4.12.

### 4.8 `GET /books/stats` 🔒

Ringkasan koleksi user yang sedang login, untuk halaman dashboard. Dihitung langsung di database (`GROUP BY`), sehingga frontend **tidak perlu** mengambil seluruh halaman `GET /books` untuk menghitung sendiri.

**Response `200 OK`**

```json
{
  "total": 3,
  "byStatus": { "WANT_TO_READ": 1, "READING": 1, "COMPLETED": 1 },
  "byCategory": [
    { "categoryId": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e", "name": "Science", "count": 2 },
    { "categoryId": null, "name": null, "count": 1 }
  ],
  "finishedByYear": [{ "year": 2026, "count": 1 }]
}
```

| Field | Tipe | Keterangan |
|---|---|---|
| `total` | integer | Jumlah seluruh buku milik user |
| `byStatus` | object | **Selalu** memuat ketiga status (`WANT_TO_READ`, `READING`, `COMPLETED`); bernilai `0` bila tidak ada buku dengan status itu |
| `byCategory` | array | Hanya kategori yang mempunyai buku; kategori tanpa buku tidak muncul. `categoryId` dan `name` **selalu sama-sama terisi atau sama-sama `null`**; entri `null` = buku tanpa kategori (paling banyak satu entri, hanya muncul bila ada), yang daftarnya ada di `GET /books?categoryId=none`. Urutan: `count` terbesar dulu; bila `count` sama, kategori bernama diurutkan `name` A–Z dan entri tanpa kategori paling akhir |
| `finishedByYear` | array | Jumlah buku per tahun `finishedOn`, tahun terbaru lebih dulu. Hanya tahun yang mempunyai buku; buku `COMPLETED` tanpa tanggal selesai tidak dihitung, sehingga jumlahnya bisa lebih kecil dari `byStatus.COMPLETED` |

- Jumlah seluruh `count` di `byCategory` dan jumlah seluruh nilai `byStatus` keduanya **selalu** sama dengan `total`: semua angka dihitung dari satu query, sehingga tetap konsisten meski buku ditambah/dihapus bersamaan.
- Bila sebuah kategori terhapus tepat saat statistik dihitung, buku di dalamnya dihitung sebagai tanpa kategori (sesuai perilaku database: `categoryId` menjadi `null`).
- User tanpa buku → `{ "total": 0, "byStatus": { "WANT_TO_READ": 0, "READING": 0, "COMPLETED": 0 }, "byCategory": [], "finishedByYear": [] }`.
- Hanya buku milik user dari token yang dihitung (aturan kepemilikan yang sama dengan endpoint buku lain).
- Route ini didahulukan dari `GET /books/:id`, sehingga `stats` tidak pernah diperlakukan sebagai ID.

**Error**

| Status | Kondisi |
|---|---|
| 401 | Token tidak ada atau tidak valid |

### 4.9 `GET /books/export` 🔒

Mengunduh **seluruh** buku milik user (tanpa pagination dan filter) sebagai file CSV, untuk cadangan atau dibuka di spreadsheet.

**Response `200 OK`**

| Header | Nilai |
|---|---|
| `Content-Type` | `text/csv; charset=utf-8` |
| `Content-Disposition` | `attachment; filename="koleksi-buku.csv"` |

```csv
Judul,Penulis,Status,Kategori,Tanggal mulai,Tanggal selesai,Rating,Tahun terbit,Jumlah halaman,ISBN,Catatan,Ditambahkan,Terakhir diubah
Clean Code,Robert C. Martin,Selesai dibaca,Technology,2026-11-13,2026-11-20,4,2008,464,978-0132350884,Contoh refactoring terbaik ada di bab 14.,2026-11-13T08:20:00.000Z,2026-11-20T08:25:00.000Z
'=1+1,"Penulis, Anonim",Ingin dibaca,,,,,,,,,2026-11-14T09:00:00.000Z,2026-11-14T09:00:00.000Z
```

- UTF-8 **dengan BOM** (agar huruf beraksen terbaca benar di Excel), pemisah koma, setiap baris diakhiri `\r\n` (termasuk baris terakhir).
- Baris pertama selalu judul kolom; user tanpa buku menerima judul kolom saja.
- Urutan: buku yang **paling lama** ditambahkan lebih dulu, sehingga impor ulang (§4.10) mempertahankan urutan koleksi.
- `Status` memakai label Indonesia (`Ingin dibaca`, `Sedang dibaca`, `Selesai dibaca`). `Kategori` berisi nama kategori, kosong bila buku tanpa kategori. `Tanggal mulai` dan `Tanggal selesai` berupa `YYYY-MM-DD`. Tanggal, rating, catatan, dan data terbitan yang belum diisi dibiarkan kosong. `Ditambahkan` dan `Terakhir diubah` dalam ISO 8601 UTC.
- `ISBN` ditulis dengan satu tanda hubung (`978-0132350884`, `080442957-X`). Tanpa tanda hubung, Excel mengubahnya menjadi angka: `9.78013E+12`, atau kehilangan nol di depannya.
- Field yang memuat koma, tanda kutip, atau baris baru (mis. di `Catatan`) diapit tanda kutip; tanda kutip di dalamnya ditulis ganda (RFC 4180).
- Judul, penulis, atau catatan yang diawali `=`, `+`, `-`, atau `@` diberi awalan `'` agar spreadsheet tidak menjalankannya sebagai formula. Impor (§4.10) membuang awalan ini kembali.
- Excel dengan format regional yang memakai titik koma sebagai pemisah daftar (mis. Indonesia) menampilkan file ini dalam satu kolom bila dibuka dengan klik dua kali; buka lewat **Data → From Text/CSV**. Google Sheets dan LibreOffice mengenali pemisahnya.

**Error**

| Status | Kondisi |
|---|---|
| 401 | Token tidak ada atau tidak valid |

### 4.10 `POST /books/import` 🔒

Menambahkan banyak buku sekaligus dari isi file CSV. Frontend membaca file lalu mengirim **isinya** sebagai string dalam JSON (bukan upload multipart):

```json
{ "csv": "Judul;Penulis;Status;Kategori\r\nCosmos;Carl Sagan;Sedang dibaca;Science\r\nDune;Frank Herbert;;" }
```

| Field | Aturan |
|---|---|
| `csv` | Wajib, string tidak kosong, maks. 1.000.000 karakter |

**Format file**

- Baris 1 adalah judul kolom. Kolom `Judul` dan `Penulis` wajib ada (`Title` dan `Author` juga diterima); `Status`, `Kategori` (atau `Category`), `Tanggal mulai` (atau `Start date`), `Tanggal selesai` (atau `Finish date`), `Rating`, `Tahun terbit` (atau `Published year`), `Jumlah halaman` (atau `Page count`), `ISBN`, dan `Catatan` (atau `Notes`) opsional. Nama kolom tidak peka huruf besar/kecil dan urutannya bebas; kolom lain (mis. `Ditambahkan` dari file ekspor) diabaikan.
- Pemisah `,` atau `;` dideteksi dari baris judul kolom (Excel dengan format regional Indonesia menyimpan CSV dengan `;`). BOM di awal diabaikan; akhir baris boleh `\r\n` atau `\n`.
- Field boleh diapit tanda kutip (RFC 4180), mis. untuk memuat pemisah atau baris baru; `""` di dalamnya berarti satu tanda kutip.
- `Status`: label Indonesia (`Ingin dibaca`, `Sedang dibaca`, `Selesai dibaca`) atau kode API (`WANT_TO_READ`, `READING`, `COMPLETED`), tidak peka huruf besar/kecil; kosong = `WANT_TO_READ`.
- `Kategori`: nama kategori dari `GET /categories` (§3), tidak peka huruf besar/kecil; kosong = tanpa kategori.
- `Tanggal mulai` dan `Tanggal selesai`: `YYYY-MM-DD`, atau format spreadsheet `17/01/2026` dan `1/17/2026` (Excel mengubah tanggal ke format ini saat menyimpan ulang CSV). Kosong = tidak diisi, juga untuk buku `Selesai dibaca`.
  - Tanggal bergaris miring yang hanya punya satu arti (`17/01/2026`) dibaca langsung, dan urutan hari-bulannya dipakai untuk tanggal lain di file yang sama. `03/04/2026` di file yang juga memuat `25/04/2026` berarti 3 April.
  - Bila file tidak menunjukkan urutannya, atau menunjukkan dua urutan sekaligus, tanggal yang punya dua arti **ditolak** dan tidak ditebak.
- `Rating`, `Tahun terbit`, dan `Jumlah halaman`: angka bulat tanpa pemisah ribuan; kosong = tidak diisi.
- `ISBN`: dengan atau tanpa tanda hubung. Isi yang sudah diubah Excel menjadi angka (`9.78013E+12`) ditolak, karena angka aslinya sudah hilang; tulis ulang dengan tanda hubung.
- Setiap baris divalidasi dengan aturan yang sama seperti `POST /books` (§4.2): spasi awal/akhir dihapus, judul wajib dan maks. 200 karakter, penulis wajib dan maks. 150 karakter, tanggal baca sesuai statusnya, dan batas rating, catatan, serta data terbitan. Awalan `'` di depan `=`, `+`, `-`, atau `@` (dari ekspor §4.9) dibuang.
- Baris kosong dilewati tanpa menggeser nomor baris. Maksimal **500 buku** per file. File ekspor yang melewati batas ini, atau batas 1.000.000 karakter karena banyak catatan panjang, perlu dibagi sebelum diimpor.

**Aturan simpan**

- **Semua atau tidak sama sekali**: bila satu baris saja tidak valid, tidak ada buku yang disimpan.
- Buku yang **judul dan penulisnya** sama (tidak peka huruf besar/kecil) dengan buku di koleksi user, atau dengan baris sebelumnya di file yang sama, **dilewati** dan dihitung di `skipped` (bukan error). Mengimpor ulang file ekspor sendiri tidak menggandakan koleksi. Impor juga **tidak memperbarui** buku yang sudah ada, walaupun rating atau catatannya di file berbeda.
- Buku baru disimpan sesuai urutan baris: baris terakhir menjadi buku terbaru. `createdAt` adalah waktu impor; kolom `Ditambahkan` dan `Terakhir diubah` di file tidak dipakai.

**Response `200 OK`** (juga bila tidak ada buku baru)

```json
{ "message": "Impor selesai", "imported": 2, "skipped": 1 }
```

| Field | Keterangan |
|---|---|
| `imported` | Jumlah buku yang ditambahkan |
| `skipped` | Jumlah baris yang dilewati karena buku itu sudah ada |

**Error**

| Status | Kondisi | `message` |
|---|---|---|
| 400 | `csv` tidak ada, kosong, bukan string, atau lebih dari 1.000.000 karakter | array pesan validasi, mis. `["csv should not be empty"]` |
| 400 | Kolom wajib tidak ada | `["Kolom \"Judul\" dan \"Penulis\" wajib ada di baris pertama"]` |
| 400 | Tidak ada baris buku | `["File CSV tidak berisi buku"]` |
| 400 | Lebih dari 500 buku | `["File CSV berisi lebih dari 500 buku"]` |
| 400 | Tanda kutip tidak ditutup | `["File CSV tidak valid: tanda kutip tidak ditutup"]` |
| 400 | Ada baris yang tidak valid | Satu pesan per masalah dengan nomor barisnya; paling banyak 10 pesan, lalu `"…dan N kesalahan lain"` |
| 401 | Token tidak ada atau tidak valid | `"Unauthorized"` |
| 413 | Body lebih dari 2 MB (§1.2) | `"request entity too large"` |

Contoh error baris:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": [
    "Baris 3: Judul wajib diisi",
    "Baris 3: Kategori \"Novel\" tidak dikenal (pilih Education, Fiction, History, Other, Science, atau Technology)"
  ]
}
```

Pesan per baris yang mungkin muncul: `Judul wajib diisi`, `Judul maksimal 200 karakter`, `Penulis wajib diisi`, `Penulis maksimal 150 karakter`, `Status "<nilai>" tidak dikenal (pilih Ingin dibaca, Sedang dibaca, atau Selesai dibaca)`, `Kategori "<nilai>" tidak dikenal (pilih <daftar kategori>)`, `Tanggal mulai "<nilai>" tidak dikenal (tulis TTTT-BB-HH, misalnya 2026-01-17)`, `Tanggal mulai "03/04/2026" bisa berarti 2026-04-03 atau 2026-03-04 (tulis TTTT-BB-HH)` (keduanya juga untuk `Tanggal selesai`), `Rating "<nilai>" tidak valid (tulis angka 1 sampai 5)`, `Tahun terbit "<nilai>" tidak valid (tulis angka 1000 sampai 2027)` (batas atasnya tahun depan), `Jumlah halaman "<nilai>" tidak valid (tulis angka 1 sampai 99999)`, `ISBN "<nilai>" tidak valid (tulis lengkap dengan tanda hubung, misalnya 978-979-3062-79-2)`, `Catatan maksimal 2000 karakter`, dan empat pesan aturan tanggal berbahasa Indonesia di §4.2.

### 4.11 `POST /books/bulk-update` 🔒

Mengubah status, kategori, atau keduanya untuk banyak buku sekaligus. Contoh menandai dua buku sedang dibaca dan mengosongkan kategorinya:

```json
{
  "ids": [
    "a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607",
    "0c9e7b52-1d3f-4a86-9b27-6f5e4d3c2b1a"
  ],
  "status": "READING",
  "categoryId": null
}
```

| Field | Aturan |
|---|---|
| `ids` | Wajib, array berisi 1–5.000 ID buku (UUID). ID yang berulang dihitung sekali |
| `status` | Opsional: `WANT_TO_READ`, `READING`, atau `COMPLETED`. Tidak boleh `null` |
| `categoryId` | Opsional: ID kategori, atau `null` untuk mengosongkan kategori |

- Minimal salah satu dari `status` dan `categoryId` harus dikirim. Field lain ditolak (§1.6), termasuk tanggal baca.
- Status baru **menghapus tanggal baca** yang tidak lagi berlaku, seperti di `PATCH` (§4.2), dan mempertahankan yang masih berlaku. Tidak ada tanggal yang diisi: buku yang menjadi `COMPLETED` tanpa `finishedOn` tetap tanpa `finishedOn`.
- Buku yang tidak ada **atau milik user lain** dilewati dan tidak dihitung. Bila semuanya dilewati, jawabannya tetap 200 dengan `updated: 0`, bukan 404.
- Berhasil seluruhnya atau tidak sama sekali: permintaan yang ditolak tidak mengubah satu buku pun.
- `updatedAt` ikut berubah, `createdAt` tidak.

**Response `200 OK`**

```json
{ "message": "Buku berhasil diubah", "updated": 2 }
```

`updated` adalah jumlah buku yang ditemukan dan diubah.

Pesan validasi `ids`, di endpoint ini dan di §4.12: `ids should not be empty`, `ids must be an array`, `ids must contain no more than 5000 elements`, dan `each value in ids must be a UUID`. Bila `ids` tidak dikirim, keempatnya muncul sekaligus.

### 4.12 `POST /books/bulk-delete` 🔒

Menghapus banyak buku sekaligus. Buku yang dihapus **tidak bisa dikembalikan**; frontend meminta konfirmasi lebih dulu.

```json
{
  "ids": [
    "a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607",
    "0c9e7b52-1d3f-4a86-9b27-6f5e4d3c2b1a"
  ]
}
```

Aturan `ids`, buku yang dilewati, dan "seluruhnya atau tidak sama sekali" sama dengan §4.11.

**Response `200 OK`**

```json
{ "message": "Buku berhasil dihapus", "deleted": 2 }
```

`deleted` adalah jumlah buku yang ditemukan dan dihapus.

### 4.13 Error Endpoint Books

| Status | Kondisi | `message` |
|---|---|---|
| 400 | Validasi body/query gagal, field tidak dikenal | array pesan validasi |
| 400 | `:id` bukan UUID | `"Validation failed (uuid is expected)"` |
| 400 | `categoryId` berformat UUID tetapi kategorinya tidak ada | `"Kategori tidak ditemukan"` |
| 400 | Tanggal baca tidak cocok dengan status, di luar rentang, atau terbalik (§4.2) | array pesan, mis. `["Tanggal selesai tidak boleh sebelum tanggal mulai"]` |
| 400 | `PATCH` dengan body kosong `{}`, atau `POST /books/bulk-update` tanpa `status` dan `categoryId` | `"Tidak ada data yang diubah"` |
| 400 | Data terkait hilang saat buku disimpan (mis. kategori terhapus tepat saat itu) | `"Data terkait tidak ditemukan"` |
| 400 | Isi CSV impor tidak bisa dipakai (§4.10) | array pesan, mis. `"Baris 3: Judul wajib diisi"` |
| 401 | Token tidak ada atau tidak valid | `"Unauthorized"` |
| 404 | Buku tidak ada **atau milik user lain** (tidak berlaku di §4.11 dan §4.12) | `"Buku tidak ditemukan"` |
| 413 | Body lebih dari 2 MB | `"request entity too large"` |

---

## Riwayat Perubahan

| Tanggal | Perubahan |
|---|---|
| 2026-11-13 | Draft awal: konvensi umum, `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| 2026-11-13 | Tambah `GET /categories` |
| 2026-11-13 | Tambah endpoint Books: CRUD, search, filter, pagination |
| 2026-11-13 | Endpoint bawaan `GET /api/v1` ("Hello World") dihapus; catatan pengujian e2e; catatan validasi `name` |
| 2026-11-14 | `POST /auth/register`: `name` di-trim sebelum validasi — nama berisi spasi saja kini ditolak 400 (sebelumnya diterima dan tersimpan kosong). Jumlah tes diperbarui |
| 2026-11-14 | Tambah `GET /books/stats` (§4.8) — ringkasan total, per status, per kategori untuk dashboard (permintaan mentor). Bagian error Books menjadi §4.9 |
| 2026-11-14 | §4.8 diperjelas setelah code review: jaminan konsistensi `total`, pasangan `categoryId`/`name` selalu sama-sama terisi atau `null`, aturan urutan saat `count` sama, perlakuan kategori terhapus. Bentuk response tidak berubah |
| 2026-11-15 | §3: daftar 6 kategori dinyatakan **final** dan `GET /categories` tetap wajib login (keputusan tim, issue #11). Endpoint dan bentuk response tidak berubah |
| 2026-11-17 | Hardening hasil audit (issue #22): `JWT_EXPIRES_IN` tanpa satuan = detik (§1.3); error database yang tidak ditangani → 409/400/404, bukan 500 (§1.5, §4.9); email di-trim sebelum validasi (§2.1, §2.2); batas atas `page` dan pencarian literal untuk `%`, `_`, `\` (§4.4). §1.3 diperbaiki agar sesuai implementasi untuk token milik user yang sudah dihapus (keputusan akhir di issue #15). Endpoint dan bentuk response sukses tidak berubah; jumlah tes diperbarui |
| 2026-11-17 | Token milik user yang sudah dihapus → 401 di semua endpoint 🔒 (issue #15, opsi a; §1.3, §4.9). Batas atas `page` menjadi 90071992547409 agar offset selalu tepat (§4.4). Bentuk response sukses tidak berubah; jumlah tes diperbarui |
| 2026-11-17 | Rate limiting login dan register per IP (issue #14): status 429 dengan `Retry-After` (§1.5, §2.1, §2.2, §2.4). Bentuk response sukses tidak berubah; jumlah tes diperbarui |
| 2026-11-17 | Tidak ada perubahan endpoint. Jumlah tes diperbarui dan CI GitHub Actions ditambahkan (issue #23) |
| 2026-11-17 | §2.4: catatan bahwa `Retry-After` belum terbaca oleh JavaScript di browser (CORS). Tidak ada perubahan endpoint |
| 2026-11-21 | Tidak ada perubahan endpoint. §4.2 dan §4.4 menuliskan perilaku yang sudah ada dan dipakai frontend: `categoryId` string kosong ditolak 400; parameter query tanpa nilai (`status=`, `categoryId=`, `page=`, `limit=`) ditolak 400, `search=` kosong diabaikan. Koleksi Bruno ditambah 6 request untuk kasus ini dan untuk field asing pada `PATCH` (88 request / 141 tes) |
| 2026-12-19 | Tidak ada endpoint baru; bentuk response sukses tidak berubah. `POST /books` dengan `"status": null` kini ditolak 400 (sebelumnya 500, §4.2). Token hanya diterima bila ditandatangani HS256 (§1.3). `Retry-After` kini terbaca oleh JavaScript di browser lewat CORS (§2.4). Header `X-Powered-By` tidak lagi dikirim. Jumlah tes e2e diperbarui |
| 2026-12-19 | `GET /books` (§4.4): parameter baru `sort` (`newest` bawaan, `title`, `author`), dan `search` kini mencocokkan judul **atau penulis** (PRD v1.7, FR-10 dan FR-15). Tanpa `sort`, urutan dan bentuk response tidak berubah. Koleksi Bruno ditambah folder `07 Sort and Search` (100 request / 159 tes); jumlah tes diperbarui |
| 2026-12-19 | Endpoint baru `GET /books/export` (§4.9) dan `POST /books/import` (§4.10) untuk ekspor dan impor CSV (PRD v1.8, FR-16 dan FR-17); bagian error Books menjadi §4.11. Batas body JSON dinaikkan dari 100 KB (bawaan) menjadi 2 MB, dan body yang lebih besar ditolak 413 (§1.2, §1.5). Endpoint lain dan bentuk response-nya tidak berubah. Koleksi Bruno ditambah folder `08 CSV` (113 request / 183 tes); jumlah tes diperbarui |
| 2026-12-19 | Tidak ada perubahan endpoint. PRD v1.9 (FR-18, pilihan tema terang/gelap) hanya mengubah frontend; status dokumen kini mencakup PRD v1.9 |
| 2026-12-24 | Tanggal baca (PRD v1.10, FR-19). Tidak ada endpoint baru. Setiap objek Book mendapat dua field baru, `startedOn` dan `finishedOn` (§4.1), yang boleh dikirim di `POST` dan `PATCH` (§4.2). `GET /books` mendapat parameter `finishedYear` dan nilai `sort=finished` (§4.4); `GET /books/stats` mendapat `finishedByYear` (§4.8); file ekspor mendapat kolom `Tanggal mulai` dan `Tanggal selesai` sebelum `Ditambahkan`, dan impor membacanya (§4.9, §4.10). **Perubahan perilaku:** `PATCH` yang mengubah `status` menghapus tanggal yang tidak lagi berlaku. Buku yang sudah ada mendapat `null` untuk kedua tanggal. Koleksi Bruno ditambah folder `09 Reading Dates` (130 request / 216 tes); jumlah tes diperbarui. Laporan cetak (FR-20) hanya di frontend |
| 2026-12-24 | Kelola akun (PRD v1.11, FR-21 sampai FR-23). Tiga endpoint baru: `PATCH /auth/me` (§2.5), `POST /auth/change-password` (§2.6), dan `POST /auth/delete-account` (§2.7); dua yang terakhir ikut dibatasi per IP (§2.4). **Perubahan perilaku:** token yang diterbitkan sebelum password terakhir diganti dijawab 401 di semua endpoint 🔒 (§1.3). Token yang sudah ada saat pembaruan dipasang tetap berlaku. Bentuk response endpoint lain tidak berubah. Koleksi Bruno ditambah folder `10 Account` (150 request / 245 tes); jumlah tes diperbarui |
| 2026-12-25 | Rating, catatan, dan data terbitan (PRD v1.12, FR-24 dan FR-25). Tidak ada endpoint baru. Setiap objek Book mendapat lima field baru, `rating`, `notes`, `publishedYear`, `pageCount`, dan `isbn` (§4.1), yang boleh dikirim di `POST` dan `PATCH` (§4.2). Buku yang sudah ada mendapat `null` untuk kelimanya. `GET /books` mendapat nilai `sort=rating` (§4.4). File ekspor mendapat kolom `Rating`, `Tahun terbit`, `Jumlah halaman`, `ISBN`, dan `Catatan` sebelum `Ditambahkan`, dan impor membacanya (§4.9, §4.10). **Perubahan perilaku:** kolom `Catatan` di file impor, yang sebelumnya diabaikan, kini disimpan sebagai catatan buku. Karakter NUL di teks kini dibuang; sebelumnya dijawab 500 (§1.2). Koleksi Bruno ditambah folder `11 Book Details` (165 request / 274 tes); jumlah tes diperbarui |
| 2026-12-25 | Daftar lebih praktis (PRD v1.13, FR-26 dan FR-27). Tidak ada endpoint baru, dan bentuk response tidak berubah. `GET /books` mendapat parameter `title` dan `author`, yang dicocokkan seluruhnya, dan `categoryId` menerima `none` untuk buku tanpa kategori (§4.4). Koleksi Bruno ditambah folder `12 Uncategorized and Same Book` (179 request / 297 tes); jumlah tes diperbarui. Jumlah buku per halaman (FR-27) memakai `limit` yang sudah ada |
| 2026-12-25 | Ubah dan hapus banyak buku sekaligus (PRD v1.14, FR-28 dan FR-29). Dua endpoint baru: `POST /books/bulk-update` (§4.11) dan `POST /books/bulk-delete` (§4.12); bagian error Books menjadi §4.13. Endpoint lain dan bentuk response-nya tidak berubah. Koleksi Bruno ditambah folder `13 Bulk Changes` (202 request / 336 tes); jumlah tes diperbarui |
