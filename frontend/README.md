# Personal Library Management — Frontend

Website Next.js untuk Personal Library Management: daftar akun, masuk, kelola koleksi buku (cari judul atau penulis, filter, urutkan, pindah halaman, ubah status, ekspor dan impor CSV), dan dashboard ringkasan, dengan tema terang, gelap, atau mengikuti tema perangkat. Semua data diambil dari backend REST API di folder `backend/`.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · ESLint

Kontrak API yang dipakai: [`docs/API-CONTRACT.md`](../docs/API-CONTRACT.md).

---

## 1. Prasyarat

| Kebutuhan | Keterangan |
|---|---|
| Node.js | 22.12 atau lebih baru (sama dengan backend) |
| Backend | Berjalan di `http://localhost:3001`. Lihat [`backend/README.md`](../backend/README.md) |

## 2. Menjalankan

Semua perintah dijalankan di folder `frontend/`.

```bash
npm install
cp .env.example .env.local      # Git Bash / macOS / Linux
copy .env.example .env.local    # Command Prompt / PowerShell
npm run dev
```

Buka **`http://localhost:3000`** (bukan `127.0.0.1:3000`).

- Jalankan backend lebih dulu. Backend hanya menerima request dari `http://localhost:3000` (CORS).
- Bila port 3000 sedang dipakai, Next.js pindah ke port lain dan request-nya ditolak backend. Hentikan dulu program yang memakai port 3000.

| Variabel (`.env.local`) | Keterangan |
|---|---|
| `NEXT_PUBLIC_API_URL` | Alamat backend, mis. `http://localhost:3001/api/v1`. Awalan `NEXT_PUBLIC_` wajib agar terbaca di browser. Nilainya ditanam saat `npm run dev`/`npm run build`, jadi jalankan ulang setelah mengubahnya |

`.env.local` tidak di-commit; yang di-commit hanya `.env.example`.

## 3. Script

| Script | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan di port 3000 |
| `npm run build` | Build produksi, termasuk pemeriksaan TypeScript |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint (aturan Next.js, React Hooks, dan TypeScript) |
| `npm test` | Unit test Vitest untuk fungsi di `lib/` (122 tes) |

## 4. Halaman

| Alamat | Halaman | Butuh login |
|---|---|---|
| `/` | Mengarahkan ke `/books` atau `/login` | — |
| `/register` | Daftar akun; setelah berhasil langsung masuk. Pengguna yang sudah masuk diarahkan ke `/books` | Tidak |
| `/login` | Masuk; setelah berhasil kembali ke halaman asal (`?next=`). Pengguna yang sudah masuk langsung diarahkan | Tidak |
| `/books` | Daftar buku: cari judul atau penulis, filter status dan kategori, urutkan (Terbaru, Judul A–Z, Penulis A–Z), pindah halaman, ganti status. Pencarian, filter, urutan, dan halaman tersimpan di alamat, mis. `/books?status=READING&sort=title&page=2`. "Hapus filter" mengosongkan pencarian dan filter, tetapi urutan tetap. Tombol "Ekspor CSV" dan "Impor CSV" (lihat di bawah) | Ya |
| `/books/new` | Tambah buku | Ya |
| `/books/[id]` | Detail, ubah, dan hapus buku | Ya |
| `/dashboard` | Total buku, jumlah per status, dan jumlah per kategori | Ya |
| Alamat lain | Halaman 404 berbahasa Indonesia | — |

Setiap halaman punya judul tab sendiri, mis. "Daftar Buku · Personal Library".

### Ekspor dan impor CSV

- **Ekspor CSV** mengunduh seluruh koleksi sebagai `koleksi-buku-YYYY-MM-DD.csv` (tanggal lokal): kolom Judul, Penulis, Status, Kategori, Ditambahkan, Terakhir diubah; UTF-8 dengan BOM agar huruf beraksen terbaca di Excel. Di Excel dengan format regional Indonesia, buka file lewat **Data → From Text/CSV** (klik dua kali menampilkan semua kolom dalam satu kolom karena pemisahnya koma).
- **Impor CSV** menambahkan buku dari file `.csv` (maks. 1 MB, 500 buku). Kolom wajib Judul dan Penulis; Status dan Kategori opsional; kolom lain diabaikan. File hasil ekspor bisa langsung diimpor, termasuk ke akun lain. File dari Excel boleh memakai koma atau titik koma, dan file CSV lama dari Excel (Windows-1252) tetap terbaca.
- Buku yang judul dan penulisnya sudah ada dilewati. Setelah impor muncul ringkasan, mis. "3 buku ditambahkan, 2 dilewati karena sudah ada.", dan daftar dimuat ulang.
- Bila ada baris yang salah, tidak ada buku yang disimpan dan setiap kesalahan ditampilkan dengan nomor barisnya, mis. "Baris 3: Judul wajib diisi".
- Aturan lengkap: [`docs/API-CONTRACT.md`](../docs/API-CONTRACT.md) §4.9–4.10.

### Tema

- Pemilih tema ada di header dan di bawah kartu Masuk/Daftar: **Terang**, **Gelap**, atau **Ikuti sistem** (bawaan).
- Pilihan disimpan di `localStorage` dengan kunci `theme`. "Ikuti sistem" menghapus kunci itu dan mengikuti tema perangkat, termasuk saat tema perangkat berubah.
- Skrip kecil di `<head>` (`THEME_SCRIPT` di `lib/theme.ts`) memasang atribut `data-theme` pada `<html>` sebelum halaman tampil, sehingga tidak ada kilatan tema terang.

## 5. Struktur

```text
frontend/
├── app/
│   ├── layout.tsx         # Root layout: judul tab, bahasa, font, skrip tema, ThemeSync
│   ├── globals.css        # Token warna tema terang dan gelap
│   ├── page.tsx           # / → /books atau /login
│   ├── not-found.tsx      # Halaman 404
│   ├── login/             # Halaman Masuk (layout.tsx hanya memberi judul tab)
│   ├── register/          # Halaman Daftar Akun
│   └── (app)/             # Halaman yang butuh login; folder berkurung tidak ikut menjadi alamat
│       ├── layout.tsx     # Cek token + GET /auth/me + header; "Coba lagi"/"Keluar" bila gagal
│       ├── books/         # Daftar (page.tsx), tambah (new/), detail-ubah-hapus ([id]/)
│       └── dashboard/     # Ringkasan dari GET /books/stats
├── components/            # AppHeader, AuthCard, BookForm, BookFilters, BookTable, Pagination,
│                          # BackToBookListLink, BookCsvButtons, ErrorAlert, SuccessAlert,
│                          # ThemeSwitcher (pilihan tema), ThemeSync (memasang tema di <html>)
├── lib/
│   ├── api.ts             # Satu-satunya pemanggil API + fungsi per endpoint
│   ├── auth.ts            # Token di localStorage (useToken)
│   ├── bookListQuery.ts   # Pencarian, filter, dan halaman daftar buku ↔ alamat (URL)
│   ├── bookInput.ts       # Isian form buku ↔ body request (trim, "Tanpa kategori" = null)
│   ├── bookCsv.ts         # Nama file ekspor, pemeriksaan file impor, pembacaan UTF-8/Windows-1252, ringkasan
│   ├── useBookCsv.ts      # Ekspor dan impor CSV di halaman daftar buku
│   ├── download.ts        # Menyimpan blob sebagai file unduhan
│   ├── theme.ts           # Pilihan tema, penentuan terang/gelap, skrip <head> (aman untuk Server Component)
│   ├── themePreference.ts # Membaca, menyimpan, dan memasang tema di browser (useThemePreference)
│   ├── navigation.ts      # Alamat Masuk dengan halaman asal, daftar buku terakhir
│   ├── types.ts           # Bentuk data sesuai API Contract
│   ├── labels.ts          # Label status: Ingin dibaca, Sedang dibaca, Selesai dibaca
│   ├── validation.ts      # Validasi form (aturan sama dengan backend)
│   ├── useCategories.ts   # GET /categories
│   ├── format.ts          # Tanggal UTC → waktu lokal
│   ├── metadata.ts        # Nama aplikasi dan format judul tab
│   ├── url.ts             # Menyusun alamat dengan query string
│   ├── ui.ts              # Kelas Tailwind yang dipakai berulang
│   └── *.test.ts          # Unit test (npm test)
├── next.config.ts         # Header keamanan
└── vitest.config.ts
```

## 6. Aturan Penting

- Token disimpan di `localStorage`, tidak pernah di URL; password tidak pernah disimpan. Keluar = hapus token (backend tidak punya endpoint logout).
- Respons 401 dari endpoint selain login → token dihapus dan pengguna dibawa ke `/login?next=<halaman asal>&reason=expired` dengan pesan "Sesi Anda telah berakhir". Setelah masuk, pengguna kembali ke halaman asal. 401 dari login berarti email atau password salah.
- `next` hanya diterima bila berupa alamat di aplikasi ini; selain itu pengguna dibawa ke `/books`, agar halaman Masuk tidak bisa dipakai untuk mengalihkan ke situs lain. `safeNextPath` membacanya dengan parser URL browser dan memakai hasil bacaannya, bukan mencocokkan teksnya, karena browser membuang tab dan baris baru: `/%09/situs-lain` tampak seperti alamat biasa, tetapi dibuka sebagai situs lain.
- Request yang tidak dijawab dalam 15 detik dibatalkan dengan pesan "Server tidak merespons. Coba lagi."
- Respons 429 menampilkan sisa waktu dari header `Retry-After`, mis. "Coba lagi dalam 42 detik".
- Respons 413 (body lebih dari 2 MB) ditampilkan sebagai "Data terlalu besar untuk dikirim."
- File impor diperiksa di browser sebelum dikirim (berakhiran `.csv`, tidak kosong, maks. 1 MB), lalu isinya dikirim sebagai `{ csv }` ke `POST /books/import`. Ekspor diunduh lewat `fetch` dengan token, bukan tautan langsung, karena token tidak pernah ditaruh di URL.
- Bila `GET /auth/me` gagal karena server tidak bisa dihubungi, halaman menampilkan tombol "Coba lagi" dan "Keluar".
- Body request hanya berisi field yang ada di kontrak. Ubah buku (`PATCH`) hanya mengirim field yang berubah, dan "Tanpa kategori" dikirim sebagai `null`.
- Parameter pencarian dan filter yang kosong tidak dikirim. Backend menolak `status=`, `categoryId=`, dan `page=` tanpa nilai (400). Nilai tidak valid di alamat (mis. `?status=X` atau `?page=0`) diabaikan sebelum dikirim.
- Mengganti status buku saat filter status aktif memuat ulang daftar, sehingga buku yang tidak lagi cocok hilang dari daftar.
- ID kategori selalu diambil dari `GET /categories`, tidak pernah ditulis di kode.
- Teks dari pengguna ditampilkan sebagai teks biasa React, tanpa `dangerouslySetInnerHTML`.
- Setiap respons membawa header `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy`, tanpa `X-Powered-By`.
- Warna ditulis lewat token tema dari `app/globals.css` (mis. `bg-surface`, `text-ink`, `text-ink-muted`, `border-line`, `text-accent-ink`), bukan kelas palet langsung seperti `bg-white` atau `text-gray-900`, agar tema gelap ikut berubah. Warna baru = token baru beserta nilai gelapnya di blok `[data-theme="dark"]`.
- Skrip tema di `<head>` adalah skrip inline. Bila kelak memakai Content Security Policy tanpa `'unsafe-inline'`, skrip itu perlu nonce.
- Kode ditulis tanpa komentar (clean code): maksud kode disampaikan lewat nama, fungsi kecil, dan tes.

## 7. Pengujian

`npm test` menjalankan 122 unit test (Vitest) untuk validasi form, klien API (token, timeout, 401, 413, 429, alamat API, ekspor dan impor CSV), parameter daftar buku di alamat (termasuk urutan), alamat Masuk dan daftar buku terakhir, konversi form buku, nama file ekspor, pemeriksaan dan pembacaan file impor, ringkasan impor, serta pilihan tema (membaca, menyimpan, memasang, dan skrip `<head>`). CI GitHub Actions menjalankan `npm run lint`, `npm test`, dan `npm run build` pada setiap pull request.

Sebelum membuat PR, jalankan ketiga perintah itu, lalu uji manual:

1. Daftar akun → masuk → tambah buku → cari dan filter → ubah status → dashboard → hapus → keluar.
2. Filter dan halaman tetap sama setelah membuka detail buku lalu kembali, setelah tombol Back browser, dan setelah halaman dimuat ulang.
3. Dua akun berbeda masing-masing hanya melihat bukunya sendiri.
4. Ekspor CSV → impor file itu lagi (semua dilewati) → impor file dengan baris salah (pesan per baris, tidak ada buku yang tersimpan).
5. Dalam keadaan sudah masuk, buka `/login?next=/%09/example.com` → sampai di `/books`, bukan di `example.com`.
5. Ganti tema Terang, Gelap, dan Ikuti sistem di beberapa halaman, lalu muat ulang: tema tetap dan tidak berkedip.

Hasil uji terakhir dicatat di [`docs/IMPLEMENTATION-LOG.md`](../docs/IMPLEMENTATION-LOG.md).

> Next.js mengirim telemetri anonim saat `dev` dan `build`. Untuk mematikannya: `npx next telemetry --disable` (berlaku untuk semua project Next.js di komputer itu), atau set environment variable `NEXT_TELEMETRY_DISABLED=1`. Job CI frontend sudah memakai `NEXT_TELEMETRY_DISABLED=1`.
