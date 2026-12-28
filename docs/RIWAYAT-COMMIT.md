# Riwayat Commit

Penjelasan dalam bahasa Indonesia untuk setiap commit di branch `main`: apa yang diubah dan apa maksudnya. Judul commit asli tetap apa adanya (bahasa Inggris, format Conventional Commits). History tidak ditulis ulang, karena SHA commit dirujuk di [`IMPLEMENTATION-LOG.md`](IMPLEMENTATION-LOG.md), di halaman PR, dan di issue.

**Cakupan:** 188 commit di `main`, dari [`0f942d6`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/0f942d6397dd2abfa17b37b0142e83904e5fe70e) (2026-11-13) sampai [`212bc64`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/212bc64c2b42f6e0f109a75d3752d749481704f0) (merge PR #53, 2026-12-28). Commit sesudahnya dicatat pada pembaruan berikutnya.

## Cara Membaca

- Hampir semua perubahan masuk lewat Pull Request (PR) dan di-merge dengan "Create a merge commit". Karena itu `main` berisi commit merge berjudul "Merge pull request #N from DDDdonutss/<branch>", yang membawa commit-commit di dalam PR tersebut. Di dokumen ini, commit merge ditulis di bawah judul setiap PR.
- Nomor yang dilewati (#9–#16, #22–#23, #29–#34) adalah nomor issue. GitHub memakai satu urutan nomor untuk issue dan PR.
- Klik SHA untuk membuka commit di GitHub, atau nomor PR untuk membuka diskusi dan isinya.

| Awalan judul | Arti |
|---|---|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug atau celah |
| `docs` | Dokumen saja |
| `test` | Pengujian |
| `chore` | Persiapan atau perawatan project |
| `refactor` | Merapikan kode tanpa mengubah perilaku |
| `style` | Format kode saja |
| `build` | Dependensi dan alat build |
| `ci` | Workflow CI di GitHub Actions |

Teks dalam kurung setelah awalan menunjukkan bagian yang diubah, mis. `feat(auth)` berarti fitur baru di modul autentikasi.

## Ringkasan

| Tanggal | Isi | PR |
|---|---|---|
| 13–14 Nov 2026 | Backend: setup, autentikasi, kategori, kelola buku, dan dokumen | [#1](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/1)–[#5](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/5) |
| 14 Nov 2026 | Perbaikan validasi nama dan statistik untuk dashboard | [#6](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/6)–[#8](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/8) |
| 15 Nov 2026 | Pelacakan lewat GitHub Issues, hapus Observe, kategori final, audit dokumen | [#17](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/17)–[#21](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/21) |
| 17 Nov 2026 | Hardening backend, token akun terhapus, rate limiting, unit test dan CI | [#24](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/24)–[#28](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/28) |
| 18 Nov 2026 | Edit README lewat web GitHub | — |
| 21 Nov 2026 | Frontend dalam 6 tahap, tes Bruno tambahan, dokumentasi rilis, panduan riwayat commit | [#35](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/35)–[#44](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/44) |
| 19 Des 2026 | Audit dan perbaikan, kode tanpa komentar, tes dan CI frontend, urutan dan pencarian penulis | [#45](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/45) |
| 19–23 Des 2026 | Ekspor dan impor CSV, mode gelap, dan catatan merge-nya | [#46](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/46)–[#49](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/49) |
| 23 Des 2026 | Security review dan perbaikan open redirect di halaman Masuk | [#50](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/50) |
| 23–24 Des 2026 | Tanggal baca, cetak laporan, dan kelola akun, beserta security review-nya | [#51](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/51) |
| 24–25 Des 2026 | Pembaruan paket alat pengembangan yang ditandai `npm audit`, dan catatan merge PR #51 | [#52](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/52) |
| 25–28 Des 2026 | Rating, catatan, dan data terbitan, daftar buku yang lebih praktis, serta ubah dan hapus banyak buku | [#53](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/53) |

## Detail per PR

### Langsung ke `main` (tanpa PR)

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`0f942d6`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/0f942d6397dd2abfa17b37b0142e83904e5fe70e) | 2026-11-13 | chore: initialize project structure and documentation | Commit pertama: kerangka repository berisi `README.md`, `.gitignore`, PRD (kebutuhan produk), dan jobdesk Team Lead. |
| [`ec4c453`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ec4c4536af661099d7b2da075a46979d0abd1861) | 2026-11-13 | chore(backend): initialize NestJS application | Membuat aplikasi backend NestJS di folder `backend/` dari template bawaan, beserta konfigurasi lint (oxlint), format (Prettier), dan TypeScript. |

### PR [#1](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/1) — Fondasi database

Merge [`51d8fb7`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/51d8fb748c7730224e58f3dcd5ea8b93357850c9) · 2026-11-14 · branch `feature/backend-setup`

Memasang Prisma 7 dan membuat skema serta migrasi database pertama.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`bcba60c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/bcba60ce2eae978db900d6ad634c3ae8bc00274d) | 2026-11-13 | chore(backend): set up Prisma database foundation | Memasang Prisma 7, membuat skema database (`schema.prisma`), dan migrasi awal `20261113060551_init`. |

### PR [#2](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/2) — Autentikasi

Merge [`40c9d2d`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/40c9d2dcdc17591b44eb054bdef2095b2019b90c) · 2026-11-14 · branch `feature/backend-auth`

Daftar akun, masuk dengan token JWT, dan data pengguna yang sedang masuk, lengkap dengan tes Bruno dan API Contract bagian autentikasi.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`86d13d3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/86d13d34f0d686eeee3c6b6a195dfc2213136c7b) | 2026-11-13 | feat(auth): implement user registration | Fitur daftar akun (`POST /auth/register`): input divalidasi dan password disimpan sebagai hash. |
| [`a04d65a`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a04d65a06c17f6bb35b50da5921b27a513c47dcc) | 2026-11-13 | docs: record checkpoint commits in implementation log | Mencatat commit-commit awal (checkpoint) di Implementation Log. |
| [`6cfee46`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6cfee467f132f59ce9d9b7a1d33342ea3bade1e6) | 2026-11-13 | fix(auth): return correct status codes for registration errors | Perbaikan: error saat daftar akun kini mengembalikan kode status yang benar, mis. 409 untuk email yang sudah terdaftar. |
| [`43dfa87`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/43dfa8717d6f06cda2e2f8826779a6f8cc7f9341) | 2026-11-13 | feat(backend): add /api/v1 prefix and validate JWT config at startup | Semua endpoint diberi awalan `/api/v1`, dan aplikasi menolak start bila konfigurasi JWT tidak valid. |
| [`ed82f30`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ed82f30472a73a3b4dfdc902d35eec642d4a52d5) | 2026-11-13 | style(backend): remove BOM and stray blank lines | Merapikan format: menghapus karakter BOM dan baris kosong berlebih. Perilaku tidak berubah. |
| [`54b7a47`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/54b7a4748059c4ee7b69f1852312cb5472cdfe0a) | 2026-11-13 | docs: record register stabilization in implementation log | Mencatat perbaikan fitur daftar akun di Implementation Log. |
| [`6461cbc`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6461cbc07d92f801ad9409a208a400e4eb984568) | 2026-11-13 | chore(backend): add .env.example and prisma generate scripts | Menambah `.env.example` (contoh konfigurasi) dan script `prisma generate`, agar clone baru bisa langsung di-build. |
| [`592385e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/592385ec8ae3d87f7ce87afd89e28bb908e5de4a) | 2026-11-13 | test(api): add Bruno collection for registration | Koleksi Bruno (uji API) untuk daftar akun: berhasil, email ganda (termasuk beda huruf besar/kecil), dan input tidak valid. |
| [`263f008`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/263f0088637b58b63db25a07c369c2103fac1c7d) | 2026-11-13 | feat(auth): add login, JWT guard and current user endpoint | Fitur masuk (`POST /auth/login`) yang mengembalikan token JWT, guard untuk endpoint yang butuh login, dan `GET /auth/me` untuk data pengguna yang sedang masuk. |
| [`c20b748`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c20b748ffb449c203dc6496a703c40f08ae1da9c) | 2026-11-13 | feat(backend): enable CORS for the frontend origin | Mengizinkan request dari alamat frontend (CORS). Alamatnya diatur lewat `.env`. |
| [`84b50c0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/84b50c0f6f6d3139953e4a0e2899462162e04ddf) | 2026-11-13 | test(api): add Bruno tests for login and current user | Tes Bruno untuk masuk (berhasil, password salah, email tidak dikenal, beda huruf besar/kecil, input tidak valid) dan `GET /auth/me`. |
| [`ee83aa4`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ee83aa4dfcd2235d16eac823fe022cebfbe2d10d) | 2026-11-13 | docs: add API contract for auth and record auth progress | Membuat `docs/API-CONTRACT.md` bagian autentikasi dan mencatat progresnya. |

### PR [#3](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/3) — Kategori

Merge [`8b8d2d5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/8b8d2d54658e44460c01c990be0694e4d8c34549) · 2026-11-14 · branch `feature/backend-categories`

Kategori global yang dipakai semua pengguna: data awal (seed) dan endpoint `GET /categories`.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`1005c7a`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/1005c7a20968f4c7eab3d0dd2bb2f5b6dbeb8546) | 2026-11-13 | chore(db): add global category seed | Script seed untuk mengisi kategori global yang dipakai semua pengguna. |
| [`2b629a1`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2b629a1855ffc4c8885924587fd6dfc5bc31b913) | 2026-11-13 | feat(categories): add global category endpoint | Endpoint `GET /categories` untuk mengambil daftar kategori. |
| [`3099a96`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/3099a96fb2ab433add4c76d266f8ed36e7df3a29) | 2026-11-13 | test(api): add Bruno tests for categories | Tes Bruno kategori: daftar kategori, tanpa token (401), dan hasil yang sama untuk pengguna lain. |
| [`6f4fc22`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6f4fc224fde0c6a264c1af9fa7edf9811b29c2e4) | 2026-11-13 | docs: document category API and record progress | Mendokumentasikan endpoint kategori di API Contract dan mencatat progres. |

### PR [#4](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/4) — Kelola buku

Merge [`bcc5de5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/bcc5de540e187be957da647c6cd4e0f18624c1b7) · 2026-11-14 · branch `feature/backend-books`

Tambah, lihat, ubah, dan hapus buku dengan pencarian, filter, dan pagination, beserta tes Bruno, tes e2e, dan README backend.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`6f0c7e0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6f0c7e04e731029906c8a7a06c01a7f83b4dc551) | 2026-11-13 | feat(books): add book CRUD with search, filters and pagination | Fitur kelola buku: tambah, lihat, ubah, dan hapus, dengan pencarian judul, filter status dan kategori, serta pagination. Setiap pengguna hanya mengakses bukunya sendiri. |
| [`016a0c1`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/016a0c1197231b5d05d32ef7b51bd300d4025219) | 2026-11-13 | test(api): add Bruno tests for books and data ownership | Tes Bruno untuk buku, termasuk memastikan pengguna lain tidak bisa melihat, mengubah, atau menghapus buku yang bukan miliknya. |
| [`2aab5b0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2aab5b06a28a7e2d494ed1efc18476a1c99e291a) | 2026-11-13 | docs: document books API and record book management progress | Mendokumentasikan endpoint buku di API Contract dan mencatat progres. |
| [`29129ad`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/29129adaa25aa4a7553b8cceb8355fae2ff154cb) | 2026-11-13 | docs(backend): replace scaffold README with setup and usage guide | Mengganti README bawaan NestJS dengan panduan setup dan penggunaan backend. |
| [`92cbcdd`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/92cbcdda3e31fab5a2777084424f7202ca920d9b) | 2026-11-13 | docs: record backend README in implementation log | Mencatat README backend di Implementation Log. |
| [`f1608b1`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/f1608b100204217ba35089529db2e19d0e047570) | 2026-11-13 | refactor(backend): extract global app configuration into configureApp | Memindahkan pengaturan global aplikasi ke satu fungsi `configureApp` agar bisa dipakai ulang, mis. oleh tes e2e. Perilaku tidak berubah. |
| [`7aa750c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/7aa750ccba8458eeefcaf0e757d01ea892dc88e3) | 2026-11-13 | refactor(backend): remove scaffold Hello World endpoint | Menghapus endpoint contoh "Hello World" bawaan template. |
| [`d3616be`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/d3616be8601de81025b74cdf739b41e081af76cc) | 2026-11-13 | test(e2e): replace scaffold test with end-to-end API suite | Mengganti tes contoh dengan rangkaian tes end-to-end (Vitest) yang menguji API sungguhan. |
| [`22bd949`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/22bd949021c9d2cec9cb8d085a484c175292749a) | 2026-11-13 | docs: document e2e tests and record hello world removal | Mendokumentasikan tes e2e di README dan mencatat penghapusan endpoint contoh. |

### PR [#5](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/5) — Sinkronisasi dokumen

Merge [`5737185`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/57371853312d1d63eff979cc5792649f44cdb103) · 2026-11-14 · branch `docs/sync-project-docs`

Menyamakan dokumen dengan kode dan memindahkan project ke repository `LIBRARY_PERSONAL`.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`ae19af3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ae19af30539bbc7b46a5e0d02590805260c652f3) | 2026-11-13 | docs: sync project documentation with implementation | Menyamakan isi dokumen (README, PRD, API Contract, jobdesk) dengan kode yang sudah dibuat. |
| [`46bdef3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/46bdef3eb2a567face5e6d3b9c57c5f886e476ee) | 2026-11-13 | docs: point documentation to the PENYIMPAN_BUKU repository | Mengarahkan tautan dokumen ke repository `PENYIMPAN_BUKU`, yang sempat dipakai sebelum pindah. |
| [`b16f9f7`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b16f9f7ec791a07b37373b0cc191094b5048d112) | 2026-11-13 | docs: move to LIBRARY_PERSONAL and keep MASTER-PROMPT internal | Pindah ke repository `LIBRARY_PERSONAL` (yang dipakai sampai sekarang). `MASTER-PROMPT.md` dijadikan dokumen internal dan tidak di-commit. |
| [`a4d798f`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a4d798f43cb76f798faff74b802c0d89c72d861e) | 2026-11-13 | docs: record that old repositories need manual deletion | Mencatat bahwa repository lama perlu dihapus secara manual. |

### PR [#6](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/6) — Perbaikan validasi nama

Merge [`9df7c4e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/9df7c4e912b0c37080e35231060a4a47766c46f4) · 2026-11-14 · branch `fix/register-name-trim`

Nama yang hanya berisi spasi kini ditolak saat daftar akun.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`2d8c0a8`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2d8c0a8086ce24d305eeff3298cbba69e0dfab56) | 2026-11-14 | fix(auth): reject whitespace-only names at registration | Perbaikan: nama berisi spasi saja sebelumnya lolos validasi dan tersimpan kosong. Sekarang nama di-trim dulu baru divalidasi, sama seperti form buku; ditambah tes e2e. |
| [`a6e9aed`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a6e9aed6b34ae001a38e8f4d820ffb98d09f1d81) | 2026-11-14 | docs: record PR merges and the register name validation fix | Mencatat merge PR sebelumnya dan perbaikan validasi nama. |

### PR [#7](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/7) — Statistik untuk dashboard

Merge [`ae82f1d`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ae82f1de6bd9fe589e4f5dc5a05b91d28459de87) · 2026-11-14 · branch `feature/backend-book-stats`

Endpoint `GET /books/stats`, sumber data halaman dashboard.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`ed34f55`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ed34f554978fb3bb7083e522722e6f9140fa8236) | 2026-11-14 | feat(books): add collection statistics endpoint for the dashboard | Endpoint `GET /books/stats`: total buku, jumlah per status, dan jumlah per kategori milik pengguna, dihitung langsung di database (bukan dengan mengambil seluruh daftar). |
| [`703580e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/703580ed025932b647859cc3c82fc3a93e7d2cf2) | 2026-11-14 | docs: document the statistics endpoint and update project scope | Mendokumentasikan endpoint statistik dan memasukkan dashboard ke scope project. |

### PR [#8](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/8) — Perbaikan statistik

Merge [`cd252f3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/cd252f341eb3b3f7bbfe7ad56b38c85ebe986e35) · 2026-11-14 · branch `fix/book-stats-review`

Perbaikan hasil code review endpoint statistik.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`8de7ff3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/8de7ff396fe2a0767c63c574d4010aeb63ebc90f) | 2026-11-14 | fix(books): make collection statistics consistent and self-contained | Perbaikan hasil review: total, jumlah per status, dan jumlah per kategori dihitung dari satu query, sehingga ketiganya selalu konsisten. |
| [`ef3a244`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ef3a244da5497d7993cd9f04136133c2a9e1b041) | 2026-11-14 | docs: record PR #6-#7 merges, review results and statistics fixes | Mencatat merge PR #6–#7, hasil review, dan perbaikan statistik. |

### PR [#17](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/17) — Mulai memakai GitHub Issues

Merge [`224b784`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/224b784c9628d449b496e9e587f3eed1d045d081) · 2026-11-15 · branch `docs/record-pr-8`

Mencatat merge PR #8 dan menautkan pekerjaan sisa ke issue #9–#16.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`4221517`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/42215175fb9682a77603e8c930eaf668f3cad183) | 2026-11-15 | docs: record PR #8 merge and GitHub issue tracking | Mencatat merge PR #8; pekerjaan sisa mulai dilacak di GitHub Issues. |
| [`87bd3e4`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/87bd3e43d459011c6f54227665195e4242e1adde) | 2026-11-15 | docs: link remaining work to GitHub issues #9-#16 | Menautkan setiap pekerjaan sisa di dokumen ke issue #9–#16. |
| [`0ba57b0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/0ba57b0477bd88b9bfa05a557c9cbed39ab6aa48) | 2026-11-15 | docs: record branches linked to issues #10-#16 | Mencatat branch yang dibuat untuk issue #10–#16. |

### PR [#18](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/18) — Hapus NestJS Observe

Merge [`eabb131`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/eabb13159ae41ff1511c210f8c58ab8fe1a82378) · 2026-11-15 · branch `chore/observe-module-decision`

Menghapus integrasi telemetri eksternal sesuai keputusan issue #10.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`bfa7542`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/bfa7542744bf2d785b68a39e7b4f84f2355398b5) | 2026-11-15 | chore(backend): remove nestjs observe integration | Menghapus paket NestJS Observe (pengiriman telemetri ke layanan luar) dari kode, konfigurasi, dan dependensi. Keputusan issue #10. |

### PR [#19](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/19) — Kategori final

Merge [`f57d87e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/f57d87edaae03773d013ebc8662087d914ba5658) · 2026-11-15 · branch `chore/category-list`

Menetapkan 6 kategori dan memastikan `GET /categories` tetap wajib login (issue #11).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`7b3b229`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/7b3b229c1b7c3576d7ec8c2d4361162a31a68e80) | 2026-11-15 | chore(categories): finalize category list and keep GET /categories protected | Menetapkan 6 kategori final di seed dan memastikan `GET /categories` tetap butuh login; tes dan dokumen disesuaikan (issue #11). |

### PR [#20](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/20) — Catatan PR #18–#19

Merge [`b245340`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b24534058e370fb849acd265b47db70b205f088e) · 2026-11-15 · branch `docs/record-pr-18-19`

Mencatat merge PR #18 dan #19.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`ea55c95`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ea55c958c112cb004ad1783dfc0d8ddb618b287f) | 2026-11-15 | docs: record PR #18-#19 merges and before/after comparison | Mencatat merge PR #18–#19 beserta perbandingan sebelum dan sesudahnya. |

### PR [#21](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/21) — Audit dokumen

Merge [`90a8888`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/90a8888c3a8243d25589f4557ef2f4eca99aa87f) · 2026-11-15 · branch `docs/sync-docs-audit`

Memperbaiki versi dan informasi yang usang di dokumen.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`4867b82`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/4867b82118638b40eab5a7185188e9950a8feecd) | 2026-11-15 | docs: fix stale versions and record documentation audit | Audit dokumen: memperbaiki versi dan informasi yang sudah usang. |

### PR [#24](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/24) — Hardening backend

Merge [`906edf5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/906edf5837a944217d4013b2fc7e8756ba629bea) · 2026-11-17 · branch `fix/backend-hardening`

Memperbaiki temuan audit kode (issue #22 dan #16).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`ff3422c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ff3422c85ad41a2b6783e7d84f13db3354cc7cf7) | 2026-11-17 | style(prisma): format prisma module and service with Prettier | Merapikan format dua file modul Prisma dengan Prettier (issue #16). Perilaku tidak berubah. |
| [`48bf887`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/48bf887de4baeb715328dc46fa865c456f2ebf34) | 2026-11-17 | fix(backend): harden JWT expiry, pagination, search, and Prisma errors | Perbaikan hasil audit kode (issue #22): format `JWT_EXPIRES_IN` divalidasi saat start, email di-trim sebelum divalidasi, batas atas `page`, pencarian aman untuk karakter khusus, dan error database dipetakan ke kode status yang tepat. |
| [`a66df34`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a66df344ae68572d04b309db8ad8e0dac8ff2062) | 2026-11-17 | docs: record code audit and backend hardening (#22, #16) | Mencatat hasil audit kode dan hardening backend. |

### PR [#25](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/25) — Token akun terhapus

Merge [`63ca322`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/63ca32244b9c854c2a472e2a63b8d24d23b7cffc) · 2026-11-17 · branch `fix/jwt-deleted-user`

Menolak token milik akun yang sudah dihapus (issue #15) dan menerapkan perbaikan hasil review PR #24.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`411c998`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/411c998167127f0132c3e37ba88a293311190556) | 2026-11-17 | fix(auth): reject tokens of deleted users and apply PR #24 review fixes | Token milik akun yang sudah dihapus kini ditolak (401) di semua endpoint (issue #15), ditambah perbaikan hasil review PR #24. |
| [`8be53db`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/8be53db23ed3454e8e50c129ee4ceac53a648a18) | 2026-11-17 | docs: record PR #24 merge, review results, and deleted-user tokens (#15) | Mencatat merge PR #24, hasil review, dan perubahan untuk token akun terhapus. |

### PR [#26](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/26) — Rate limiting

Merge [`278e95c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/278e95c7adccf75ab288be6dfc7b333994afd075) · 2026-11-17 · branch `feature/auth-rate-limit`

Membatasi percobaan login dan daftar akun per IP (issue #14).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`f4d2a30`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/f4d2a30d889e680ad0c253291d6b4c8386a84775) | 2026-11-17 | feat(auth): rate limit login and register per IP | Membatasi percobaan login dan daftar akun per IP: bawaan 5 kali per menit, diatur lewat `AUTH_RATE_LIMIT_PER_MINUTE`. Selebihnya dijawab 429. |
| [`dda51e8`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/dda51e846f064dc3a6e063ff07ed73da6fb6db92) | 2026-11-17 | docs: record PR #25 merge, issue #10 closure, and rate limiting (#14) | Mencatat merge PR #25, penutupan issue #10, dan rate limiting. |

### PR [#27](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/27) — Unit test dan CI

Merge [`08be376`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/08be3763c2a33985ad6508246eb897144dce3a44) · 2026-11-17 · branch `chore/tests-ci`

Menambah unit test serta CI GitHub Actions yang berjalan di setiap PR (issue #23).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`d28b47c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/d28b47ca34cfcb1e5f01a35ab7b849a2d1f4dcd2) | 2026-11-17 | test: cover auth and book write paths and add GitHub Actions CI | Unit test tambahan untuk autentikasi dan buku, tes e2e untuk token kedaluwarsa dan daftar akun bersamaan, serta CI GitHub Actions yang menjalankan pemeriksaan dan semua tes di setiap PR. |
| [`c75ba12`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c75ba12f11f3a89e60de7d9e5e5943130e5f45a1) | 2026-11-17 | test: sort status codes numerically in parallel register test | Perbaikan kecil di tes: kode status diurutkan sebagai angka, sesuai peringatan lint yang muncul di CI. |
| [`353659f`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/353659f0acb7e5f90ba51d28a734b7f976e8206b) | 2026-11-17 | docs: record PR #26 merge, tests, and CI (#23) | Mencatat merge PR #26, tes baru, dan CI. |

### PR [#28](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/28) — Tugas frontend di issue #12

Merge [`addedeb`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/addedeb75b2c0de490c77d754b049ff50ca667b3) · 2026-11-17 · branch `docs/record-pr-27`

Mencatat merge PR #27 dan melengkapi daftar tugas frontend.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`6cf9d5a`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6cf9d5ac459bc6fd375da155b0114bc6948bf3e3) | 2026-11-17 | docs: record PR #27 merge and complete frontend tasks in issue #12 | Mencatat merge PR #27 dan melengkapi daftar tugas frontend di issue #12. |

### Langsung ke `main` (tanpa PR)

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`c7154b3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c7154b352e700a8d26c2c0c3bdb3d401542dfd5c) | 2026-11-18 | edit readme.md | Edit langsung lewat web GitHub. Judulnya kurang deskriptif; isinya menghapus baris `docs/MASTER-PROMPT.md` dari tabel Dokumentasi di `README.md`, karena dokumen itu internal dan tidak ada di repository. |

### PR [#35](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/35) — Frontend 1/6: setup

Merge [`2ca49f9`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2ca49f980c9087f7e86bf1c38e72dee940d64e66) · 2026-11-21 · branch `feature/frontend-setup`

Aplikasi Next.js dan fondasinya (issue #29).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`727be34`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/727be34d43ea5bbae5b813ae8670e38a051216e4) | 2026-11-21 | feat(frontend): set up Next.js app and API client | Membuat aplikasi frontend Next.js di folder `frontend/` beserta fondasinya: satu fungsi pemanggil API yang menangani semua kode error, tipe data, label status, penyimpanan token, dan README. |

### PR [#36](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/36) — Frontend 2/6: daftar akun, masuk, keluar

Merge [`c874245`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c8742457ecbba11166611321af405174e863bf32) · 2026-11-21 · branch `feature/frontend-auth`

Halaman autentikasi dan penjagaan halaman yang butuh login (issue #30).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`cd92f47`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/cd92f4728aedfef035ad5829a0c8bd3df4893ee5) | 2026-11-21 | feat(frontend): add register, login, logout, and protected pages | Halaman daftar akun dan masuk (validasi sama dengan backend), layout yang mewajibkan login, header dengan nama pengguna, dan tombol Keluar. |

### PR [#37](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/37) — Frontend 3/6: daftar dan tambah buku

Merge [`b0bd861`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b0bd8618139c3ceab6c5b0e2671b53095ccdb5ee) · 2026-11-21 · branch `feature/frontend-books`

Halaman daftar buku dan tambah buku (issue #31).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`c886156`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c886156ae20f8e30e46667741d8237775a4d70de) | 2026-11-21 | feat(frontend): add book list and create book page | Halaman daftar buku (halaman pertama) dan halaman tambah buku dengan pilihan kategori. |

### PR [#38](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/38) — Frontend 4/6: detail, ubah, hapus

Merge [`dd98ef5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/dd98ef5a72d413bf77e4a6f62c4891370d51c1f6) · 2026-11-21 · branch `feature/frontend-book-detail`

Halaman detail buku dan ganti status dari daftar (issue #32).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`08c85d0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/08c85d0e96909780125684678c863258afb33b9b) | 2026-11-21 | feat(frontend): add book detail, edit, delete, and status change | Halaman detail untuk melihat, mengubah, dan menghapus buku; status juga bisa diganti langsung dari daftar. |

### PR [#39](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/39) — Frontend 5/6: cari, filter, pindah halaman

Merge [`663892f`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/663892f52a97d207d2cf7096867bb0a0af26f585) · 2026-11-21 · branch `feature/frontend-books-search`

Pencarian, filter, dan pagination di daftar buku (issue #33).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`f9a90f1`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/f9a90f1e22ee1836200f28edb07e16eabbeef085) | 2026-11-21 | feat(frontend): add search, filters, and pagination to the book list | Cari judul, filter status dan kategori, serta pindah halaman di daftar buku. Parameter kosong tidak dikirim ke backend. |

### PR [#40](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/40) — Frontend 6/6: dashboard

Merge [`ede065b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ede065b8c34394297b62da71202b11bce729c86d) · 2026-11-21 · branch `feature/frontend-dashboard`

Halaman dashboard dan menu di header (issue #34).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`b09e8b0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b09e8b0aac9a1832aeb7b416170e0ded48f702e5) | 2026-11-21 | feat(frontend): add dashboard page and header menu | Halaman dashboard (total, per status, per kategori), menu Buku dan Dashboard di header, dan README frontend yang lengkap. |

### PR [#41](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/41) — Tes Bruno untuk kontrak frontend

Merge [`2559e7b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2559e7bde088fbd3da20f6441cfb6cc7b40f45ec) · 2026-11-21 · branch `test/bruno-frontend-contract`

Enam tes API untuk aturan yang dipakai frontend, lalu aturan itu ditulis di API Contract.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`729d97b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/729d97bc1173c98225eb4708ee99584d88f3bfaf) | 2026-11-21 | test(api): cover empty query params and categoryId/PATCH edge cases | Enam tes Bruno baru untuk aturan API yang dipakai frontend: parameter query kosong, `categoryId` null atau string kosong, dan field di luar kontrak. |
| [`a1709f4`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a1709f4e0bf7f6894f0823ee14c75b21510989a7) | 2026-11-21 | docs(api): state empty query param and empty categoryId rules | Menuliskan aturan tersebut di API Contract (§4.2 dan §4.4). |

### PR [#42](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/42) — Dokumentasi rilis frontend

Merge [`d28c4ce`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/d28c4ce58ac1bd159998c3e600d22353e094cafb) · 2026-11-21 · branch `docs/record-frontend-prs`

Mencatat rilis frontend di dokumen dan menutup issue #12.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`45f6da7`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/45f6da7e8139c239366fd12b3f13dbd1528e549e) | 2026-11-21 | docs: record frontend release and update project status | Mencatat rilis frontend di Implementation Log, serta memperbarui README, PRD, dan jobdesk. |

### PR [#43](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/43) — Catatan PR #42 dan pembersihan branch

Merge [`592fb59`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/592fb595a70fae0ee1194488db37ad3bb9c61bd1) · 2026-11-21 · branch `docs/record-pr-42`

Mencatat merge PR #42 dan penghapusan dua branch lama.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`832f571`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/832f5711c0a1230cb16f2bf2c0dcaed3c689c588) | 2026-11-21 | docs: record PR #42 merge and old branch cleanup | Mencatat merge PR #42 dan penghapusan dua branch lama di Implementation Log. |

### PR [#44](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/44) — Panduan riwayat commit

Merge [`b9ef62d`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b9ef62d84b4bf3e4b9c87298a02f868942c59537) · 2026-11-21 · branch `docs/commit-history`

Menambahkan dokumen ini.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`7c4c1b3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/7c4c1b3df851a1b3c79c4065aa9b488f8281e239) | 2026-11-21 | docs: add commit history guide in Indonesian | Menambahkan `docs/RIWAYAT-COMMIT.md`, yang menjelaskan 94 commit di `main` sampai PR #43 dalam bahasa Indonesia, per PR, dengan tautan ke setiap commit dan PR. History tidak ditulis ulang karena SHA-nya dirujuk di Implementation Log, PR, dan issue. Dokumen ini juga ditautkan dari README, dan PR #43 dicatat di Implementation Log. |

### PR [#45](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/45) — Audit, clean code, urutan dan pencarian penulis

Merge [`34ba3c6`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/34ba3c6519a0cf1bb39f78254484e072de82edc1) · 2026-12-19 · branch `claude/perbaikan-peningkatan-2d23fa`

Audit menyeluruh: perbaikan bug dan keamanan, kode tanpa komentar, serta tes dan CI untuk frontend. Lalu fitur urutan daftar buku dan pencarian berdasarkan penulis (PRD v1.7).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`aa96605`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/aa96605c64097f37bffe39eae48f246a35994439) | 2026-12-19 | refactor(backend): replace comments with self-explanatory code | Menghapus semua komentar di kode backend, tes, schema Prisma, konfigurasi, dan workflow CI, lalu memindahkan maknanya ke nama (mis. `PrismaErrorCode`) dan fungsi kecil. Perilaku tidak berubah. |
| [`ffd31a0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/ffd31a02f6d5e26ef85ecc7c714ed8e0052a162c) | 2026-12-19 | refactor(frontend): replace comments with self-explanatory code | Menghapus semua komentar di frontend dan memindahkan maknanya ke nama tipe seperti `IsoDateTime` dan `SignedOut`. Perilaku tidak berubah. |
| [`732094b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/732094b170ba7b28cbd3a602df4e8daa98f2844f) | 2026-12-19 | fix(books): reject null status when creating a book | `POST /books` dengan `"status": null` kini ditolak 400; sebelumnya lolos validasi lalu gagal 500. Validator baru `IsOptionalButNotNull` juga dipakai untuk field `PATCH`. |
| [`7179030`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/7179030b5b55c7ae2f5e847c8498eb4bc9aa1350) | 2026-12-19 | fix(security): expose Retry-After, hide X-Powered-By, and pin JWT to HS256 | Header `Retry-After` bisa dibaca frontend, header `X-Powered-By` tidak lagi dikirim, dan token hanya diterima bila ditandatangani HS256. |
| [`5fc6e4b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/5fc6e4baf5bc705cf0fc313447a983686a9c7ef2) | 2026-12-19 | chore(backend): format and lint every TypeScript file CI checks | `npm run format` dan lint kini mencakup `prisma/` dan file konfigurasi, sama dengan yang diperiksa CI, ditambah `npm run format:check`. |
| [`7487168`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/74871685c490fdc1421e845ee215ec3ca77faad8) | 2026-12-19 | build(frontend): add Vitest for unit tests | Menambahkan Vitest 4.1.12 dan Vite 8.3.8 di frontend (versi yang sama dengan backend) untuk unit test di `lib/`. |
| [`f8fba23`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/f8fba23ff8b8f92ffd265aaf7d4205acac2816ec) | 2026-12-19 | fix(frontend): reject emails the backend rejects | Form menolak email dengan akhiran domain satu huruf (mis. `a@b.c`), sama seperti backend, dan validasi form kini punya unit test. |
| [`e9fd2dd`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/e9fd2dd238516c1b7693200ebd658c849d8decd8) | 2026-12-19 | fix(frontend): harden the API client | Request dibatalkan setelah 15 detik, pesan 429 menyebut sisa detik, garis miring di akhir `NEXT_PUBLIC_API_URL` diabaikan, dan sesi yang berakhir membawa pengguna ke halaman Masuk beserta halaman asalnya. |
| [`6fc4af7`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6fc4af72981916366ca98833a5379f345797232d) | 2026-12-19 | fix(frontend): keep book list state in the URL and recover from session errors | Pencarian, filter, dan halaman tersimpan di alamat, sehingga Back dan muat ulang tetap di posisi yang sama. Buku yang tidak lagi cocok dengan filter status hilang dari daftar, dan gagal memeriksa sesi menampilkan "Coba lagi" dan "Keluar". |
| [`a2145fb`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a2145fb65ee8cfdc7ee0c15b24fe496b2c5e773d) | 2026-12-19 | feat(frontend): add page titles, a 404 page, and security headers | Judul tab untuk setiap halaman, halaman 404 berbahasa Indonesia, dan header keamanan di setiap respons. |
| [`08dceb6`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/08dceb6f6faa9d8c6e9ac4f0e4913ddcfe60d2f3) | 2026-12-19 | ci: run frontend lint, unit tests, and build | Job CI baru untuk frontend: lint, unit test, dan build. |
| [`a9d8d40`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a9d8d40995bcaa030b963f8dbc8484eee9fbcf4c) | 2026-12-19 | docs: record the audit, fixes, and clean-code convention | Mencatat audit, perbaikan, dan konvensi kode tanpa komentar di API Contract, README, jobdesk, dan Implementation Log. |
| [`57509a5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/57509a55cb44fa0f1ecfb38d9f414c566bc03bd3) | 2026-12-19 | feat(books): sort the book list and search by author | `GET /books` menerima `sort` (`newest`, `title`, `author`) dengan urutan yang stabil, dan `search` juga mencocokkan penulis. |
| [`b5d976c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b5d976c7800a089d6f41150be83d197599487c30) | 2026-12-19 | feat(frontend): sort the book list and search by author | Pilihan "Urutkan" (Terbaru, Judul A–Z, Penulis A–Z) di samping filter, tersimpan di alamat; kotak cari mencari judul atau penulis. |
| [`33ee42c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/33ee42c6b303e67083c9979790956590bf324423) | 2026-12-19 | test(api): remove comments from the Bruno collection | Menghapus komentar dan satu blok `docs` dari koleksi Bruno, sesuai konvensi tanpa komentar. |
| [`2eac3e5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2eac3e566abdcb030085f44f9ded7474baed5952) | 2026-12-19 | test(api): cover sorting and author search in Bruno | Folder Bruno baru `07 Sort and Search` untuk urutan, pencarian penulis, dan nilai `sort` yang tidak valid. |
| [`fb1e173`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/fb1e173fc708ccee75779f9b2f483b5670d095df) | 2026-12-19 | docs: record sorting and author search (PRD v1.7) | Menambahkan FR-15 dan pencarian penulis ke PRD v1.7, serta memperbarui API Contract, README, jobdesk, dan Implementation Log. |
| [`5c24e6e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/5c24e6eafcd7d99fed291939d67706de287724e0) | 2026-12-19 | docs: record PR #45 | Mencatat PR #45 di Implementation Log. |

### PR [#46](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/46) — Ekspor dan impor CSV

Merge [`1f498e3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/1f498e3d78090e6ef08a55703459bf8c61b37a74) ke `claude/perbaikan-peningkatan-2d23fa` · 2026-12-20 · branch `feature/book-csv`

Pengguna bisa mengunduh seluruh koleksi sebagai file CSV dan mengimpor buku dari file CSV (PRD v1.8). PR ini di-merge ke branch di bawahnya, bukan ke `main`; commit-commitnya masuk `main` lewat PR #48, dan merge commit di atas tidak ikut.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`99a274e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/99a274e984d49a7b72cceec7933fca7d87e111dd) | 2026-12-19 | feat(books): export and import the collection as CSV | Endpoint `GET /books/export` dan `POST /books/import`: file UTF-8 dengan BOM, pelindung formula spreadsheet, impor semua-atau-tidak-sama-sekali dengan pesan bernomor baris, buku yang sudah ada dilewati, dan batas body JSON 2 MB. |
| [`a34fd3a`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a34fd3a56da5ac5fcfed043875c49a9c46ba132e) | 2026-12-19 | test(books): keep rejecting import bodies over 2 MB | Tes e2e bahwa body di atas 2 MB tetap ditolak 413. |
| [`f251ba5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/f251ba526b85e7b2a8e6fc9902c42058056b4d7d) | 2026-12-19 | style(books): list the length-limit import after the shared imports | Merapikan urutan import di dua DTO buku. Perilaku tidak berubah. |
| [`69e1c71`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/69e1c718bce88ffc34c196fdf5b8a58d4e6a60bc) | 2026-12-19 | feat(frontend): export and import the book list as CSV | Tombol "Ekspor CSV" dan "Impor CSV" di Daftar Buku, pemeriksaan file di browser, ringkasan hasil impor, dan komponen bersama `SuccessAlert`. |
| [`405806e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/405806e5018801f1e1fd35d170469fcff77f39ad) | 2026-12-19 | fix(books): measure imported titles and authors the way POST /books does | Panjang judul dan penulis saat impor diukur sama seperti `POST /books`, sehingga judul yang diakhiri emoji tidak lagi ditolak saat file ekspornya diimpor ulang. |
| [`416b4ce`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/416b4ceebcbf231f79d99e95030d33fe4c9e55cc) | 2026-12-19 | test(api): cover CSV export and import in Bruno | Folder Bruno baru `08 CSV` untuk ekspor dan impor (13 request, 24 tes). |
| [`83c8c2d`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/83c8c2d9eeb617dd1eb6847c93919a02f86fe11d) | 2026-12-19 | test(books): check the CSV endpoints with a deleted user's token | Tes bahwa token milik user yang sudah dihapus ditolak 401 di endpoint ekspor dan impor. |
| [`98a712c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/98a712c1feb5465694afe14893c25e02fd062ceb) | 2026-12-19 | docs: record CSV export and import (PRD v1.8) | Mencatat ekspor dan impor CSV di PRD v1.8, API Contract, README, jobdesk, dan Implementation Log. |
| [`20b8f49`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/20b8f49282621934dfc5d0c3128dac3f63e46353) | 2026-12-19 | docs: record PR #46 and the missing PR #44 | Mencatat PR #46, serta PR #44 yang belum pernah tercatat, di Implementation Log dan dokumen ini. |

### PR [#47](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/47) — Mode gelap

Merge [`3c53969`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/3c5396999bd8350e8b311bd903286adcd5d58aa6) ke `feature/book-csv` · 2026-12-20 · branch `feature/dark-mode`

Pengguna memilih tema Terang, Gelap, atau Ikuti sistem (PRD v1.9). Seperti PR #46, isinya masuk `main` lewat PR #48.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`0f3aad3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/0f3aad37a0034f7d1f2c9d03f2a220f6cb77d336) | 2026-12-19 | feat(frontend): add light, dark, and system themes | Tema Terang, Gelap, atau Ikuti sistem: semua warna diganti token di `globals.css`, skrip kecil memasang tema sebelum halaman tampil, dan pemilih tema ada di header serta di bawah kartu Masuk/Daftar. |
| [`843fcb9`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/843fcb9e871b49c15b166d5675c6802e7a5f4cf4) | 2026-12-19 | docs: record light, dark, and system themes (PRD v1.9) | Mencatat tema di PRD v1.9, README, dan Implementation Log. |
| [`2d40b69`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2d40b698cf22027d7f4842d1acce5600e7e7c38b) | 2026-12-19 | Merge branch 'feature/book-csv' into feature/dark-mode | Membawa catatan PR #46 ke branch mode gelap agar kedua PR tidak berkonflik. |
| [`1fd9731`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/1fd973146915a5dcb30a68cef5cb5dbc2114a60f) | 2026-12-19 | docs: record PR #47 and align the docs with PRD v1.9 | Mencatat PR #47, dan menyatakan API Contract serta README root mencakup PRD v1.9. |

### PR [#48](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/48) — CSV dan mode gelap ke `main`

Merge [`7b7cc68`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/7b7cc68c632abfe126b54c46da5b47a2584dbb8c) · 2026-12-23 · branch `feature/csv-and-themes`

Membawa commit PR #46 dan #47 ke `main`, ditambah satu commit dokumen.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`4ac809d`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/4ac809d849d95d3458ad86f2f8f572fa36df0d8f) | 2026-12-23 | docs: record the merges of PR #45 to #47 and PR #48 | Mencatat 18 commit PR #45 di dokumen ini, serta merge PR #45–#47, PR #48, dan aturan PR bertumpuk di Implementation Log. |

### PR [#49](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/49) — Catatan merge PR #48

Merge [`6d01f7b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6d01f7b43f48c4757c3084f9ef20cc0497203a7b) · 2026-12-23 · branch `docs/record-pr-48`

Dokumen saja.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`223e3b0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/223e3b0f3beb0f7f2e05dc3af71e75434eaa1097) | 2026-12-23 | docs: record the merge of PR #48 | Mencatat 16 commit PR #46–#48 di dokumen ini, serta merge PR #48 dan pemeriksaan sesudahnya di Implementation Log. |

### PR [#50](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/50) — Perbaikan open redirect di halaman Masuk

Merge [`236412e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/236412eab0fe4a95ac19f7078bf17a7de84e6db0) · 2026-12-23 · branch `fix/login-open-redirect`

Menutup satu celah (MEDIUM) yang ditemukan security review `main`.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`164871e`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/164871eca626ead04b38a1c5a948b33a88db22d3) | 2026-12-23 | fix(frontend): keep the login redirect inside the app | Alamat tujuan setelah masuk (`next`) dibaca dengan parser URL browser dan ditolak bila keluar dari aplikasi, sehingga tautan ke halaman Masuk tidak bisa lagi membawa pengguna ke situs lain. |
| [`d8b0658`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/d8b06583c5f6c06f0b52ba54bbe89a3483db3a53) | 2026-12-23 | docs: record the security review and the login redirect fix | Mencatat hasil security review dan perbaikannya di Implementation Log dan README frontend, serta commit PR #49 di dokumen ini. |
| [`e617741`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/e617741e0671cf186c0a653f49f08f8f8c03a684) | 2026-12-23 | docs: record PR #50 | Mencatat nomor PR #50 di Implementation Log. |

### PR [#51](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/51) — Tanggal baca, cetak laporan, dan kelola akun

Merge [`a605005`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a605005de7e88d45739a6f9ab9a81f5133722b09) · 2026-12-24 · branch `feature/reading-dates-and-account`

Dua fitur dalam satu PR, masing-masing dikerjakan di branch sendiri: tanggal baca dan cetak laporan (`feature/reading-dates-and-print`), serta kelola akun (`feature/account-management`).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`e9a380b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/e9a380b0293b3bd2dc3b001191dce425267778ad) | 2026-12-23 | feat(backend): record when a book was started and finished | Dua kolom tanggal baru di tabel `Book` (migration `20261223165400_add_reading_dates`), dikirim API sebagai `startedOn` dan `finishedOn`. Tanggal harus cocok dengan status: bila buku dikembalikan ke status sebelumnya, tanggal yang tidak berlaku lagi dihapus. |
| [`02e4b01`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/02e4b01e490b5177b413eb9fce740d95d59efeb0) | 2026-12-23 | feat(backend): filter, sort, and count books by finish date | `GET /books` menerima `finishedYear` dan `sort=finished` (terbaru dulu, buku tanpa tanggal selesai di akhir). `GET /books/stats` menambahkan jumlah buku selesai per tahun. |
| [`4bbea3f`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/4bbea3f9ff1ba2c45201399ec0b90e9fd16563d5) | 2026-12-24 | feat(backend): include reading dates in CSV export and import | File ekspor mendapat kolom Tanggal mulai dan Tanggal selesai. Impor menerima `YYYY-MM-DD` dan tanggal bergaris miring dari Excel; tanggal yang bisa berarti dua hari ditolak beserta nomor barisnya, bukan ditebak. |
| [`2c314c4`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/2c314c4569385fb90dc524ea1da84e567e4f5b5d) | 2026-12-24 | feat(frontend): show, fill in, and edit reading dates | Status "Sedang dibaca" atau "Selesai dibaca" mengisi tanggal hari ini bila belum ada. Kedua tanggal bisa diubah di halaman detail, dan aplikasi bertanya dulu bila perubahan status akan menghapus tanggal. |
| [`21b9e9f`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/21b9e9f7377fe2d41c87c679b49828595a25e7ed) | 2026-12-24 | feat(frontend): filter by finish year and show books finished this year | Filter "Tahun selesai" dan urutan "Terakhir selesai" di daftar buku, serta jumlah buku yang selesai tahun ini di dashboard. |
| [`6ea4a78`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6ea4a78274b1c83689fa8f1d75d8a20661dbe2bb) | 2026-12-24 | feat(frontend): print the book list as an invoice-style report | Tombol "Cetak" membuka laporan berbentuk invoice (tanpa harga) dari buku yang cocok dengan pencarian, filter, dan urutan saat itu, untuk dicetak atau disimpan sebagai PDF. |
| [`81aa32c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/81aa32c4999a6beaf7bc5f662ae00bb56a8ae22b) | 2026-12-24 | test(api): cover reading dates in Bruno | Folder Bruno `09 Reading Dates` (17 request) dan penyesuaian enam request yang sudah ada. |
| [`caa4ba2`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/caa4ba2e7fc3902d657f83eb687d0334806ad40f) | 2026-12-24 | docs: record the merge of PR #50 | Mencatat merge PR #50 di Implementation Log dan commit-commitnya di dokumen ini. |
| [`4a3c2a5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/4a3c2a5bf1c7aaefb779f3a1506a46cd37078943) | 2026-12-24 | docs: record reading dates and the printable report (PRD v1.10) | Mencatat tanggal baca dan laporan cetak di PRD v1.10, API Contract, README, jobdesk, dan Implementation Log. |
| [`a5aafac`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a5aafac55d9131d06145a0deb33c0ab1968f7512) | 2026-12-24 | test: cover clearing dates, the 1900 limit, and undated finished books | Empat tes tambahan untuk aturan yang belum dijaga tes, mis. menghapus salah satu tanggal, batas tahun 1900, dan buku selesai tanpa tanggal. |
| [`24cad0c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/24cad0cbe89e3c6746751da0e34ba6f629a24b04) | 2026-12-24 | docs: record the mutation check of the reading date rules | Mencatat uji mutasi aturan tanggal dan jumlah tes terbaru. |
| [`dafa301`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/dafa30152baf5faaa1f62031f32b94d20dfac0ab) | 2026-12-24 | feat(backend): let users rename, change password, and delete their account | Endpoint `PATCH /auth/me`, `POST /auth/change-password`, dan `POST /auth/delete-account`. Kolom `tokenVersion` (migration `20261223180500_add_token_version`) membuat semua token lama ditolak setelah password diganti. |
| [`582ab95`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/582ab9595a8d966bc5f8f67d2342d1bc0a817cce) | 2026-12-24 | feat(frontend): add an account page for name, password, and deletion | Halaman Akun: ganti nama, ganti password (lalu masuk kembali), dan hapus akun beserta bukunya setelah memasukkan password. |
| [`fb68336`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/fb68336e71261744c9f6264eea301f9b8f396805) | 2026-12-24 | test(api): cover account management in the Bruno collection | Folder Bruno `10 Account` (20 request). |
| [`b8909ea`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b8909eab5caa0b515f0a1670b61b01f53c80a3a0) | 2026-12-24 | test(backend): accept a new password of exactly 72 bytes | Satu tes untuk batas atas password: tepat 72 byte masih diterima. |
| [`c8e985d`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c8e985d1bb4b37eb9e4caa487ec8701af8a13118) | 2026-12-24 | Merge branch 'feature/reading-dates-and-print' into feature/reading-dates-and-account | Membawa tanggal baca dan cetak laporan ke branch gabungan. |
| [`9576671`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/957667140e93890b24269d946126624210bae680) | 2026-12-24 | Merge branch 'feature/account-management' into feature/reading-dates-and-account | Membawa kelola akun ke branch gabungan. Konflik di empat file frontend diselesaikan dengan mempertahankan tambahan dari kedua fitur. |
| [`0454753`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/04547532339cbf9dfabfcc023a02f06a37913bcb) | 2026-12-24 | refactor(frontend): read the report owner from the signed-in layout | Laporan cetak memakai data pengguna yang sudah dimuat layout, sehingga nama baru langsung tampil dan profil tidak diminta dua kali. |
| [`d09d5d0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/d09d5d00aa46988e63fb67bbce2369edf2a5244d) | 2026-12-24 | fix(frontend): wrap long names and book titles instead of widening the page | Nama dan judul panjang tanpa spasi dilipat, tidak lagi menggeser halaman ke samping. |
| [`65733bf`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/65733bfc9e41d36a702ac4c03c900d65b1832d72) | 2026-12-24 | docs: record account management and the combined branch (PRD v1.11) | Mencatat kelola akun di PRD v1.11, API Contract, README, dan jobdesk, serta penggabungan kedua branch di Implementation Log. |
| [`411c6e5`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/411c6e5f826afd6d26a246322dab7ed5500454d1) | 2026-12-24 | docs: record PR #51 | Mencatat nomor PR #51 di Implementation Log dan jobdesk. |
| [`4495f38`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/4495f384f66e3a58b9dbec50776398366050345a) | 2026-12-24 | docs: record the security review of PR #51 | Mencatat hasil security review PR #51 (tanpa temuan) di Implementation Log. |

### PR [#52](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/52) — Pembaruan paket alat pengembangan

Merge [`11dc49c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/11dc49c1c233f496f64f02d8f1fcbc646b1625b4) · 2026-12-25 · branch `fix/npm-advisories`

Menutup semua temuan `npm audit` di backend dan frontend, tanpa perubahan kode aplikasi.

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`9374269`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/9374269a9507838b0a27d12de5c45d84ec1e8159) | 2026-12-24 | docs: record the merge of PR #51 | Mencatat merge PR #51 di Implementation Log dan commit-commitnya di dokumen ini. |
| [`3f75485`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/3f754852e49c2265eeb9d17acca0254e29100604) | 2026-12-24 | docs: record the removal of merged branches | Mencatat branch yang dihapus setelah merge, dan alasan satu branch dipertahankan, di Implementation Log. |
| [`a122cb7`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a122cb7b5f27edfbd67fa68c6dfccf6e5d2ff540) | 2026-12-25 | build(deps): update dev tool packages flagged by npm audit | `cross-spawn`, `effect`, `mysql2`, dan `minimatch`, yang dibawa Prisma, NestJS CLI, ESLint, dan typescript-eslint, dinaikkan ke versi yang sudah diperbaiki, sehingga `npm audit` menjadi 0. Backend memakai blok `overrides` karena Prisma dan NestJS CLI mengunci versi lama. |
| [`c42acd8`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c42acd8426a6eebe207beade1edab167d1a81cf6) | 2026-12-25 | docs: record the npm advisory fixes | Mencatat temuan, keputusan, dan pengujiannya di Implementation Log, serta cara memeriksa celah dan menghapus `overrides` di README backend. |
| [`cafd92c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/cafd92cacddaad63c18cf101dfc5824e9e7e10ce) | 2026-12-25 | docs: record PR #52 | Mencatat nomor PR #52 di Implementation Log dan mengoreksi keterangan temuan `minimatch` di frontend. |

### PR [#53](https://github.com/DDDdonutss/LIBRARY_PERSONAL/pull/53) — Rating, daftar praktis, dan ubah banyak buku

Merge [`212bc64`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/212bc64c2b42f6e0f109a75d3752d749481704f0) · 2026-12-28 · branch `feature/demo-ready`

Tiga fitur dalam satu PR, masing-masing dikerjakan di branch sendiri di atas branch sebelumnya: rating, catatan, dan data terbitan (`feature/ratings-and-notes`), daftar yang lebih praktis (`feature/practical-book-list`), serta ubah dan hapus banyak buku (`feature/bulk-book-changes`).

| Commit | Tanggal | Judul asli | Maksud perubahan |
|---|---|---|---|
| [`0f53e72`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/0f53e7297962fb68059c523b48c4fcb0b5f1697c) | 2026-12-25 | docs: record the merge of PR #52 | Mencatat merge PR #52 di Implementation Log dan commit-commitnya di dokumen ini. |
| [`bcd66e4`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/bcd66e47d48d8c4eaa9c96bcaa7ce6f58cec074c) | 2026-12-25 | feat(backend): store a rating, notes, and publication details per book | Lima kolom baru yang boleh kosong di tabel `Book` (migration `20261225055800_add_book_details`): rating 1–5, catatan, tahun terbit, jumlah halaman, dan ISBN. ISBN diperiksa angka kontrolnya dan disimpan tanpa tanda hubung. `GET /books` menerima `sort=rating`. |
| [`7a7136b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/7a7136b99b52d6608cfe6b0ff50805f4fe5c022c) | 2026-12-25 | feat(backend): include ratings, notes, and details in CSV export and import | File ekspor dan impor mendapat kolom untuk kelima data itu. ISBN ditulis dengan tanda hubung agar Excel tidak mengubahnya menjadi angka; isi yang sudah terlanjur diubah ditolak beserta nomor barisnya. |
| [`99e0dfb`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/99e0dfb999a269f980d6f3b879e6594ab938b447) | 2026-12-25 | feat(frontend): record a rating, notes, and publication details | Form buku mendapat rating bintang, tahun terbit, jumlah halaman, ISBN, dan catatan, dan halaman detail menampilkannya. Karena form lebih panjang, pesan kesalahan dan tanda tersimpan tampil di dekat tombol simpan. |
| [`b6a2c50`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b6a2c50f175a475297ebc3cdc63594219343a200) | 2026-12-25 | feat(frontend): show ratings in the book list and report, and sort by them | Kolom Rating di daftar buku dan laporan cetak, serta urutan "Rating tertinggi". |
| [`6603f22`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/6603f226850affe74b329196b0f00a0f64cd1ec3) | 2026-12-25 | test(api): cover ratings, notes, and book details in Bruno | Folder Bruno `11 Book Details` (15 request). |
| [`c3475e3`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/c3475e3f3fbdfb6cb2ea2ef08a4b66fb76cd305d) | 2026-12-25 | fix(backend): drop NUL characters that PostgreSQL cannot store | Karakter NUL dalam nama, judul, penulis, catatan, pencarian, atau isi CSV membuat API menjawab 500. Karakter yang tidak terlihat itu sekarang dibuang sebelum validasi. |
| [`23186f7`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/23186f783c74a52481bf4fe7ff3fde6f381c2ad7) | 2026-12-25 | docs: record ratings, notes, and book details (PRD v1.12) | Mencatat rating, catatan, dan data terbitan di PRD v1.12, API Contract, README, jobdesk, dan Implementation Log. |
| [`89ede84`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/89ede84503f8d6fb1b6b113395f15b4cb0efdf18) | 2026-12-25 | test(backend): share the helpers that add and list books | Fungsi bantu tes e2e untuk menambah buku dan membaca daftarnya dipakai bersama oleh beberapa grup tes. |
| [`00b6627`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/00b66279e6a0dd02b0fb8795481b683f8d6f0135) | 2026-12-25 | feat(backend): filter books without a category or with the same title and author | `GET /books` menerima `categoryId=none` untuk buku tanpa kategori, serta `title` dan `author` yang harus sama seluruhnya, tanpa membedakan huruf besar/kecil. |
| [`d7695f0`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/d7695f0bb890395f25411a41587d24b84344b36b) | 2026-12-25 | feat(frontend): link dashboard numbers to the list and filter books without a category | Setiap angka di dashboard membuka daftar buku yang dihitungnya, dan filter kategori mendapat pilihan "Tanpa kategori". |
| [`a26f747`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/a26f747fba3387556e392fdd75696fdf7596e694) | 2026-12-25 | feat(frontend): choose how many books a page shows | Pilihan jumlah buku per halaman di daftar buku, yang diingat oleh browser. |
| [`55d6161`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/55d6161cefb2abdedd501f5e26c256c5d779e4b6) | 2026-12-25 | feat(frontend): warn before saving a book that is already in the collection | Peringatan saat judul dan penulis yang diisi sama dengan buku yang sudah ada, dan konfirmasi sebelum buku itu disimpan. |
| [`fe2befb`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/fe2befb124216181fc3efb714b9c3c0526aded53) | 2026-12-25 | test(api): cover the uncategorized filter and same-book search in Bruno | Folder Bruno `12 Uncategorized and Same Book` (14 request). |
| [`1e34245`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/1e342450b929a4a7a6846ee242b9df22610ddc45) | 2026-12-25 | docs: record the practical book list and duplicate warning (PRD v1.13) | Mencatat daftar yang lebih praktis dan peringatan buku ganda di PRD v1.13, API Contract, README, jobdesk, dan Implementation Log. |
| [`f824547`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/f824547eac8190c7fb68e7c466087e3c659378b2) | 2026-12-25 | feat(backend): change or delete many books in one request | Endpoint `POST /books/bulk-update` dan `POST /books/bulk-delete` untuk paling banyak 5.000 buku. Buku milik pengguna lain tidak pernah tersentuh, dan tanggal baca yang tidak cocok dengan status baru dihapus. |
| [`0a7ef4b`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/0a7ef4bd446a0cbaa3dfa3dd95ddb803f880e33f) | 2026-12-25 | refactor(frontend): load the book list in its own hook | Pemuatan daftar buku dipindahkan dari halamannya ke `useBookList`, sebagai persiapan memilih banyak buku. |
| [`b098fb7`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/b098fb7e917889c20fd408a3c6f9b317aaa05580) | 2026-12-25 | feat(frontend): change or delete many books at once | Buku bisa dicentang satu per satu atau dipilih semua yang cocok dengan filter, lalu diganti status atau kategorinya, atau dihapus, sekaligus. Pilihan dikosongkan setiap kali daftarnya berubah. |
| [`5ed0904`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/5ed090462541cf251c4eacf80b79786649a862b9) | 2026-12-25 | test(api): cover bulk changes in Bruno | Folder Bruno `13 Bulk Changes` (23 request). |
| [`3aa7d6c`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/3aa7d6c8d6be09a80336384ae633ce6c5a50f71d) | 2026-12-25 | docs: record changing and deleting many books at once (PRD v1.14) | Mencatat ubah dan hapus banyak buku di PRD v1.14, API Contract, README, jobdesk, dan Implementation Log. |
| [`09d6973`](https://github.com/DDDdonutss/LIBRARY_PERSONAL/commit/09d69730ec93bf5ec212fc27fea37bf6647bf19b) | 2026-12-28 | docs: record PR #53 | Mencatat PR #53, pengujian ulang sebelum PR dibuat, cara membatalkan fitur terakhir saja, dan rancangan awal fitur "Siap demo" di Implementation Log. |
