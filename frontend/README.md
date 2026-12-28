# Personal Library Management — Frontend

Website Next.js untuk Personal Library Management: daftar akun, masuk, kelola koleksi buku (cari judul atau penulis, filter, urutkan, pindah halaman, ubah status, ubah dan hapus banyak buku sekaligus, tanggal baca, rating, catatan, dan data terbitan, ekspor dan impor CSV, cetak laporan, peringatan buku ganda), dashboard ringkasan, dan halaman akun (ganti nama, ganti password, hapus akun), dengan tema terang, gelap, atau mengikuti tema perangkat. Semua data diambil dari backend REST API di folder `backend/`.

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
| `npm test` | Unit test Vitest untuk fungsi di `lib/` (295 tes) |

## 4. Halaman

| Alamat | Halaman | Butuh login |
|---|---|---|
| `/` | Mengarahkan ke `/books` atau `/login` | — |
| `/register` | Daftar akun; setelah berhasil langsung masuk. Pengguna yang sudah masuk diarahkan ke `/books` | Tidak |
| `/login` | Masuk; setelah berhasil kembali ke halaman asal (`?next=`). Pengguna yang sudah masuk langsung diarahkan | Tidak |
| `/books` | Daftar buku: cari judul atau penulis, filter status, kategori (termasuk "Tanpa kategori"), dan tahun selesai, urutkan (Terbaru, Judul A–Z, Penulis A–Z, Terakhir selesai, Rating tertinggi), pindah halaman, pilih jumlah buku per halaman, ganti status, ubah atau hapus banyak buku sekaligus. Pencarian, filter, urutan, dan halaman tersimpan di alamat, mis. `/books?status=READING&sort=title&page=2`. "Hapus filter" mengosongkan pencarian dan filter, tetapi urutan tetap. Tombol "Ekspor CSV", "Impor CSV", dan "Cetak" (lihat di bawah) | Ya |
| `/books/new` | Tambah buku; tanggal baca, rating, catatan, dan data terbitan opsional. Memperingatkan bila bukunya sudah ada | Ya |
| `/books/[id]` | Detail, ubah, dan hapus buku | Ya |
| `/books/print` | Pratinjau laporan dari daftar yang sedang ditampilkan. Memakai parameter alamat yang sama dengan `/books`, mis. `/books/print?finishedYear=2026` | Ya |
| `/dashboard` | Total buku, jumlah per status, "Selesai tahun ini", dan jumlah per kategori. Setiap angka dan setiap kategori membuka daftar bukunya, mis. "Tanpa kategori" membuka `/books?categoryId=none` | Ya |
| `/account` | Akun: email dan tanggal terdaftar, ganti nama, ganti password, dan hapus akun | Ya |
| Alamat lain | Halaman 404 berbahasa Indonesia | — |

Setiap halaman punya judul tab sendiri, mis. "Daftar Buku · Personal Library".

### Tanggal baca

- Mengganti status menjadi "Sedang dibaca" mengisi tanggal mulai dengan hari ini, dan "Selesai dibaca" mengisi tanggal selesai, menurut jam komputer pengguna. Tanggal yang sudah ada tidak ditimpa. Ini berlaku di Daftar Buku dan di form detail; di detail tanggalnya bisa dikoreksi sebelum disimpan.
- Halaman Tambah buku dan impor CSV **tidak** mengisi tanggal otomatis.
- Mengembalikan status menghapus tanggal yang tidak lagi berlaku, setelah konfirmasi, mis. "Mengubah status "Sapiens" menjadi "Sedang dibaca" akan menghapus tanggal selesai (20 Des 2026). Lanjutkan?"
- Buku selesai yang tanggalnya kosong tampil "Belum diisi" di detail dan tidak ikut dihitung per tahun.

### Rating, catatan, dan data terbitan

- **Rating** dipilih dengan mengeklik bintang atau dengan tombol panah di keyboard; "Tanpa rating" mengosongkannya. Rating tampil di kolom terakhir Daftar Buku ("–" bila kosong) dan di detail.
- **Catatan** (maks. 2000 karakter) hanya tampil di detail, lengkap dengan baris barunya, dan tidak ikut dicetak.
- **Tahun terbit** (1000 sampai tahun depan), **jumlah halaman** (1–99999), dan **ISBN** diperiksa sebelum dikirim. ISBN terdiri dari 10 atau 13 angka, boleh dengan tanda hubung atau spasi. Salah satu angka salah ketik → "ISBN tidak valid. Periksa lagi 10 atau 13 angkanya."
- Semuanya opsional. Data yang kosong tampil "Belum diisi" di detail. Mengubah status tidak menghapus satu pun.
- Pesan kesalahan dan "Perubahan disimpan" muncul di dekat tombol simpan, karena form-nya lebih panjang dari layar ponsel.

### Buku ganda

- Setengah detik setelah judul dan penulis selesai diketik, form memperingatkan bila buku itu sudah ada, beserta statusnya dan tautan ke bukunya. Tautannya terbuka di tab baru agar isian form tidak hilang.
- Saat disimpan muncul konfirmasi, mis. "Buku "Dune" karya Frank Herbert sudah ada di koleksi Anda. Tetap simpan?" "Batal" tidak menyimpan apa pun dan isian form tetap ada. Bila pemeriksaannya gagal, mis. server tidak bisa dihubungi, buku tidak disimpan dan pesan kesalahannya tampil.
- Di halaman detail, keduanya hanya muncul bila judul atau penulisnya diganti, bukan saat hanya huruf besar/kecil atau data lain yang berubah.
- Buku dianggap sama bila judul **dan** penulisnya sama, tanpa membedakan huruf besar/kecil, seperti di impor CSV. ISBN tidak dibandingkan.

### Jumlah buku per halaman

- Pilihannya 10 (bawaan), 25, 50, atau 100, di kanan atas tabel. Mengubahnya kembali ke halaman 1.
- Pilihan disimpan di `localStorage` dengan kunci `booksPerPage`, bukan di alamat. Karena itu pilihannya tetap berlaku saat daftar dibuka dari menu atau dashboard, setelah dimuat ulang, dan setelah keluar, tetapi tidak ikut ke perangkat lain.

### Ubah dan hapus banyak buku

- Centang buku di Daftar Buku, atau centang kotak di judul kolom untuk satu halaman penuh. Bilah di atas tabel menampilkan jumlahnya beserta tombol "Ubah", "Hapus", dan "Batal", dan tetap terlihat saat daftar digulir.
- Setelah satu halaman penuh dipilih muncul "Pilih semua 250 buku", yang memilih semua buku yang cocok dengan pencarian dan filter, termasuk di halaman lain. Bila daftarnya berisi lebih dari 5.000 buku, persempit dulu dengan filter.
- "Ubah" membuka dialog untuk status dan kategori. Yang dibiarkan "Tidak diubah" tetap seperti semula. Dialog menyebutkan berapa buku yang akan kehilangan tanggal bacanya, dan berapa yang tanggalnya tetap kosong: berbeda dengan mengganti status satu buku, tanggal hari ini **tidak** diisi otomatis.
- "Hapus" meminta konfirmasi. Buku yang dihapus tidak bisa dikembalikan, jadi ekspor CSV lebih dulu bila perlu.
- Pilihan dikosongkan setiap kali daftarnya dimuat ulang: saat halaman, pencarian, filter, urutan, atau jumlah per halaman berganti, setelah impor CSV, dan saat sebuah buku tidak lagi cocok dengan filter karena statusnya diganti.

### Cetak laporan

- Tombol "Cetak" di Daftar Buku membuka pratinjau; "Cetak atau simpan PDF" membuka dialog cetak browser. Yang dicetak adalah daftar yang sedang ditampilkan (pencarian, filter, urutan), termasuk **semua halamannya**, bukan hanya halaman yang terlihat. Rating dicetak sebagai angka, mis. `4/5`.
- Kertas A4, latar putih juga di tema gelap, judul kolom berulang di setiap halaman, dan satu buku tidak terpotong di antara dua halaman. Nama file PDF yang diusulkan: `Laporan buku YYYY-MM-DD`.
- Nomor halaman ("Halaman 1 dari 3") memakai CSS `@page` dan menggantikan alamat web yang biasanya dicetak browser. Diuji di Microsoft Edge. Browser yang belum mendukungnya tetap mencetak laporan tanpa nomor halaman, dan mungkin menambahkan alamat webnya; matikan lewat opsi "Header dan footer" di dialog cetak.

### Ekspor dan impor CSV

- **Ekspor CSV** mengunduh seluruh koleksi sebagai `koleksi-buku-YYYY-MM-DD.csv` (tanggal lokal): kolom Judul, Penulis, Status, Kategori, Tanggal mulai, Tanggal selesai, Rating, Tahun terbit, Jumlah halaman, ISBN, Catatan, Ditambahkan, Terakhir diubah; UTF-8 dengan BOM agar huruf beraksen terbaca di Excel. Di Excel dengan format regional Indonesia, buka file lewat **Data → From Text/CSV** (klik dua kali menampilkan semua kolom dalam satu kolom karena pemisahnya koma).
- **Impor CSV** menambahkan buku dari file `.csv` (maks. 1 MB, 500 buku; bagi file ekspor yang lebih besar, mis. karena banyak catatan panjang). Kolom wajib Judul dan Penulis; Status, Kategori, Tanggal mulai, Tanggal selesai, Rating, Tahun terbit, Jumlah halaman, ISBN, dan Catatan opsional; kolom lain diabaikan. Tanggal ditulis `2026-01-17` atau seperti yang disimpan Excel (`17/01/2026`, `1/17/2026`); tanggal yang bisa berarti dua hari berbeda ditolak beserta nomor barisnya. File hasil ekspor bisa langsung diimpor, termasuk ke akun lain. File dari Excel boleh memakai koma atau titik koma, dan file CSV lama dari Excel (Windows-1252) tetap terbaca.
- Tulis ISBN dengan tanda hubung bila mengisinya di Excel, mis. `978-9793062792` seperti di file ekspor. Tanpa tanda hubung, Excel mengubahnya menjadi angka (`9.78979E+12`), dan impor menolak baris itu.
- Buku yang judul dan penulisnya sudah ada dilewati, juga bila rating atau catatannya di file berbeda. Setelah impor muncul ringkasan, mis. "3 buku ditambahkan, 2 dilewati karena sudah ada.", dan daftar dimuat ulang.
- Bila ada baris yang salah, tidak ada buku yang disimpan dan setiap kesalahan ditampilkan dengan nomor barisnya, mis. "Baris 3: Judul wajib diisi".
- Aturan lengkap: [`docs/API-CONTRACT.md`](../docs/API-CONTRACT.md) §4.9–4.10.

### Akun

- **Ganti nama** langsung terlihat di header dan di laporan cetak, tanpa memuat ulang halaman.
- **Ganti password** meminta password saat ini, lalu password baru dua kali. Setelah berhasil, semua perangkat keluar, termasuk yang sedang dipakai, dan pengguna masuk lagi dengan password baru.
- **Hapus akun** meminta password dan konfirmasi, lalu menghapus akun beserta semua bukunya secara permanen. Tombol "Ekspor CSV" di bagian yang sama menyimpan koleksi lebih dulu.
- Setelah password diganti atau akun dihapus, halaman Masuk menampilkan pemberitahuannya (`?reason=password-changed` atau `?reason=account-deleted`).
- Email tidak bisa diganti, dan "lupa password" belum tersedia (PRD §10).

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
│       ├── account/       # Akun: ganti nama, ganti password, hapus akun
│       ├── books/         # Daftar (page.tsx), tambah (new/), detail-ubah-hapus ([id]/), laporan cetak (print/)
│       └── dashboard/     # Ringkasan dari GET /books/stats
├── components/            # AppHeader, AuthCard, BookForm, BookFilters, BookTable, BookReport, Pagination,
│                          # BookListToolbar (jumlah buku, pilihan, dan hasilnya), SelectionCheckbox, BulkActions, BulkEditDialog,
│                          # BooksPerPageSelect, StatCard (angka di dashboard), BackToBookListLink, BookCsvButtons,
│                          # ErrorAlert, SuccessAlert, WarningAlert, SameBookWarning (buku yang sudah ada),
│                          # InputField (label + isian + petunjuk), PasswordField, RatingField, RatingStars, StarIcon,
│                          # ProfileForm, ChangePasswordForm, DeleteAccountForm,
│                          # ThemeSwitcher (pilihan tema), ThemeSync (memasang tema di <html>)
├── lib/
│   ├── api.ts             # Satu-satunya pemanggil API + fungsi per endpoint
│   ├── auth.ts            # Token di localStorage (useToken), mengakhiri sesi (endSession)
│   ├── currentUser.ts     # User yang sedang masuk, dibagikan layout (app) ke halaman di dalamnya
│   ├── useSubmission.ts   # Pengiriman form: pesan error dan status sedang mengirim
│   ├── bookListQuery.ts   # Pencarian, filter, dan halaman daftar buku ↔ alamat (URL)
│   ├── useBookList.ts     # Memuat daftar buku sesuai alamat, beserta buku yang dipilih
│   ├── bookSelection.ts   # Memilih dan membatalkan pilihan: satu buku, satu halaman, seluruh daftar
│   ├── bulkEdit.ts        # Ubah dan hapus banyak buku: body request, keterangan tanggal, konfirmasi, ringkasan hasil
│   ├── bookInput.ts       # Isian form buku ↔ body request (trim, "Tanpa kategori" = null, perubahan status)
│   ├── booksPerPage.ts    # Pilihan jumlah buku per halaman dan penyimpanannya di browser
│   ├── sameBook.ts        # Kapan dua buku dianggap sama, dan konfirmasi sebelum menyimpan buku ganda
│   ├── useSameBooks.ts    # Mencari buku yang sama setelah pengguna berhenti mengetik
│   ├── isbn.ts            # Merapikan dan memeriksa ISBN-10 dan ISBN-13 (aturan sama dengan backend)
│   ├── rating.ts          # Pilihan rating dan bacaannya untuk pembaca layar, mis. "4 dari 5"
│   ├── readingDates.ts    # Tanggal per status: isi otomatis, peringatan sebelum terhapus, ringkasan
│   ├── bookReport.ts      # Isi laporan cetak: nomor, lama baca, jumlah per status, keterangan filter
│   ├── date.ts            # Tanggal hari ini menurut jam komputer pengguna
│   ├── bookCsv.ts         # Nama file ekspor, pemeriksaan file impor, pembacaan UTF-8/Windows-1252, ringkasan
│   ├── useBookCsv.ts      # Ekspor dan impor CSV di halaman daftar buku
│   ├── download.ts        # Mengunduh koleksi sebagai file CSV
│   ├── theme.ts           # Pilihan tema, penentuan terang/gelap, skrip <head> (aman untuk Server Component)
│   ├── themePreference.ts # Membaca, menyimpan, dan memasang tema di browser (useThemePreference)
│   ├── navigation.ts      # Alamat Masuk dengan halaman asal dan alasannya, daftar buku terakhir
│   ├── types.ts           # Bentuk data sesuai API Contract
│   ├── labels.ts          # Label status (Ingin dibaca, Sedang dibaca, Selesai dibaca) dan "Tanpa kategori"
│   ├── validation.ts      # Validasi form (aturan sama dengan backend)
│   ├── useCategories.ts   # GET /categories
│   ├── useFinishedYears.ts # Pilihan "Tahun selesai" dari GET /books/stats
│   ├── format.ts          # Waktu UTC → waktu lokal; tanggal baca apa adanya
│   ├── metadata.ts        # Nama aplikasi dan format judul tab
│   ├── url.ts             # Menyusun alamat dengan query string
│   ├── ui.ts              # Kelas Tailwind yang dipakai berulang
│   └── *.test.ts          # Unit test (npm test)
├── next.config.ts         # Header keamanan
└── vitest.config.ts
```

## 6. Aturan Penting

- Token disimpan di `localStorage`, tidak pernah di URL; password tidak pernah disimpan. Keluar = hapus token (backend tidak punya endpoint logout).
- Respons 401 dari endpoint selain login → token dihapus dan pengguna dibawa ke `/login?next=<halaman asal>&reason=expired` dengan pesan "Sesi Anda telah berakhir". Setelah masuk, pengguna kembali ke halaman asal. 401 dari login berarti email atau password salah. Password saat ini yang salah di halaman Akun dijawab 400, sehingga pengguna tidak ikut keluar.
- Pemberitahuan di halaman Masuk hanya untuk nilai `reason` yang dikenal (`expired`, `password-changed`, `account-deleted`); nilai lain diabaikan.
- Data pengguna diambil sekali oleh layout `(app)`. Halaman di dalamnya membacanya lewat `useCurrentUser()`, bukan dengan memanggil `GET /auth/me` lagi.
- `next` hanya diterima bila berupa alamat di aplikasi ini; selain itu pengguna dibawa ke `/books`, agar halaman Masuk tidak bisa dipakai untuk mengalihkan ke situs lain. `safeNextPath` membacanya dengan parser URL browser dan memakai hasil bacaannya, bukan mencocokkan teksnya, karena browser membuang tab dan baris baru: `/%09/situs-lain` tampak seperti alamat biasa, tetapi dibuka sebagai situs lain.
- Request yang tidak dijawab dalam 15 detik dibatalkan dengan pesan "Server tidak merespons. Coba lagi."
- Respons 429 menampilkan sisa waktu dari header `Retry-After`, mis. "Coba lagi dalam 42 detik".
- Respons 413 (body lebih dari 2 MB) ditampilkan sebagai "Data terlalu besar untuk dikirim."
- File impor diperiksa di browser sebelum dikirim (berakhiran `.csv`, tidak kosong, maks. 1 MB), lalu isinya dikirim sebagai `{ csv }` ke `POST /books/import`. Ekspor diunduh lewat `fetch` dengan token, bukan tautan langsung, karena token tidak pernah ditaruh di URL.
- Bila `GET /auth/me` gagal karena server tidak bisa dihubungi, halaman menampilkan tombol "Coba lagi" dan "Keluar".
- Body request hanya berisi field yang ada di kontrak. Ubah buku (`PATCH`) hanya mengirim field yang berubah. "Tanpa kategori", "Tanpa rating", dan isian opsional yang dikosongkan dikirim sebagai `null`.
- Parameter pencarian dan filter yang kosong tidak dikirim. Backend menolak `status=`, `categoryId=`, `finishedYear=`, dan `page=` tanpa nilai (400). Nilai tidak valid di alamat (mis. `?status=X` atau `?page=0`) diabaikan sebelum dikirim.
- "Tanpa kategori" ditulis `none` hanya di alamat dan di filter `GET /books`. Di body request nilainya tetap `null`.
- Jumlah buku per halaman dan nomor halaman diganti dalam satu transisi React. Bila dipisah, terkirim permintaan untuk gabungan yang salah, mis. halaman 25 dengan 100 buku per halaman, dan pengguna berakhir di halaman terakhir, bukan halaman 1.
- Mengganti status buku memuat ulang daftar bila buku itu tidak lagi cocok dengan filter status atau tahun, atau berpindah tempat di urutan "Terakhir selesai".
- Buku yang dipilih disimpan bersama daftar yang dimuat (`useBookList`), sehingga ikut kosong saat daftarnya dimuat ulang. Yang dikirim ke API selalu ID buku yang dipilih, bukan filternya, agar buku yang baru ditambahkan di tab lain tidak ikut berubah atau terhapus.
- Tinggi bilah di atas tabel sama sebelum dan sesudah kotak pertama dicentang, agar tabel tidak bergeser dan klik berikutnya tidak meleset. Setelah "Batal" atau "Hapus" di bilah itu, dan setelah "Simpan perubahan" di dialog, fokus keyboard dipindah ke tulisan di bilah, karena tombol yang baru ditekan sudah tidak ada.
- Tanggal baca (`YYYY-MM-DD`) tidak pernah diubah ke zona waktu lokal. "Hari ini" selalu dari `localToday()`, bukan dari `toISOString()`, yang di Indonesia masih menunjukkan kemarin sampai pukul 07.00.
- ID kategori selalu diambil dari `GET /categories`, tidak pernah ditulis di kode.
- Teks dari pengguna ditampilkan sebagai teks biasa React, tanpa `dangerouslySetInnerHTML`. Nama, judul, dan catatan memakai `wrap-anywhere`, agar teks panjang tanpa spasi tidak melebarkan halaman.
- Setiap respons membawa header `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy`, tanpa `X-Powered-By`.
- Warna ditulis lewat token tema dari `app/globals.css` (mis. `bg-surface`, `text-ink`, `text-ink-muted`, `border-line`, `text-accent-ink`), bukan kelas palet langsung seperti `bg-white` atau `text-gray-900`, agar tema gelap ikut berubah. Warna baru = token baru beserta nilai gelapnya di blok `[data-theme="dark"]`. Blok itu hanya berlaku di layar (`@media screen`), sehingga semua halaman dicetak dengan warna terang. Laporan cetak memakai token `paper-*`, yang sama di kedua tema.
- Skrip tema di `<head>` adalah skrip inline. Bila kelak memakai Content Security Policy tanpa `'unsafe-inline'`, skrip itu perlu nonce.
- Kode ditulis tanpa komentar (clean code): maksud kode disampaikan lewat nama, fungsi kecil, dan tes.

## 7. Pengujian

`npm test` menjalankan 295 unit test (Vitest) untuk validasi form, pemeriksaan ISBN, klien API (token, timeout, 401, 413, 429, alamat API, ekspor dan impor CSV, pengambilan semua halaman), parameter daftar buku di alamat (termasuk urutan, tahun selesai, dan tanpa kategori), jumlah buku per halaman, pilihan buku, ubah dan hapus banyak buku, buku yang sama dan konfirmasinya, tanggal baca, isi laporan cetak, alamat Masuk dan daftar buku terakhir, akhir sesi, konversi form buku, nama file ekspor, pemeriksaan dan pembacaan file impor, ringkasan impor, serta pilihan tema (membaca, menyimpan, memasang, dan skrip `<head>`). CI GitHub Actions menjalankan `npm run lint`, `npm test`, dan `npm run build` pada setiap pull request.

Sebelum membuat PR, jalankan ketiga perintah itu, lalu uji manual:

1. Daftar akun → masuk → tambah buku → cari dan filter → ubah status → dashboard → hapus → keluar.
2. Filter dan halaman tetap sama setelah membuka detail buku lalu kembali, setelah tombol Back browser, dan setelah halaman dimuat ulang.
3. Dua akun berbeda masing-masing hanya melihat bukunya sendiri.
4. Ekspor CSV → impor file itu lagi (semua dilewati) → impor file dengan baris salah (pesan per baris, tidak ada buku yang tersimpan).
5. Dalam keadaan sudah masuk, buka `/login?next=/%09/example.com` → sampai di `/books`, bukan di `example.com`.
6. Ganti tema Terang, Gelap, dan Ikuti sistem di beberapa halaman, lalu muat ulang: tema tetap dan tidak berkedip.
7. Tandai buku "Selesai dibaca" → tanggal hari ini muncul di bawah status dan "Selesai tahun ini" bertambah → kembalikan ke "Sedang dibaca" → muncul konfirmasi; "Batal" tidak mengubah apa pun.
8. Cetak daftar berisi lebih dari satu halaman dalam tema gelap → pratinjau putih, semua buku ada, judul kolom berulang.
9. Ganti nama → nama di header ikut berubah → ganti password → keluar otomatis, dan hanya password baru yang bisa dipakai masuk → hapus akun → muncul pemberitahuan di halaman Masuk.
10. Isi rating, catatan dua baris, tahun terbit, jumlah halaman, dan ISBN → ubah status: semuanya tetap ada → urutkan "Rating tertinggi" → ganti satu angka ISBN: ditolak → pilih "Tanpa rating" dan kosongkan catatan.
11. Klik setiap angka dan setiap kategori di dashboard → jumlah buku di daftarnya sama, dan filternya sudah terpilih.
12. Buka halaman terakhir → pilih 100 buku per halaman → kembali ke halaman 1 → muat ulang, lalu buka lagi dari menu: pilihannya tetap.
13. Tambah buku yang sudah ada dengan huruf besar/kecil berbeda → muncul peringatan → simpan → "Batal": tidak ada yang tersimpan dan isian form tetap ada.
14. Centang satu halaman penuh → "Pilih semua" → lepas satu buku → "Ubah" menjadi "Sedang dibaca" → dialog menyebutkan tanggal yang akan terhapus → simpan: semuanya berubah kecuali buku yang dilepas.
15. Buka halaman terakhir → centang semua bukunya → "Hapus" → "Batal" tidak menghapus apa pun, "OK" menghapus dan membuka halaman sebelumnya → centang satu buku → pindah halaman: pilihannya kosong.

Hasil uji terakhir dicatat di [`docs/IMPLEMENTATION-LOG.md`](../docs/IMPLEMENTATION-LOG.md).

> Next.js mengirim telemetri anonim saat `dev` dan `build`. Untuk mematikannya: `npx next telemetry --disable` (berlaku untuk semua project Next.js di komputer itu), atau set environment variable `NEXT_TELEMETRY_DISABLED=1`. Job CI frontend sudah memakai `NEXT_TELEMETRY_DISABLED=1`.
