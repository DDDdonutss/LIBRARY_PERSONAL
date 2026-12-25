import { maxLength } from 'class-validator';
import {
  booksToCsv,
  MAX_IMPORTED_BOOKS,
  parseBooksCsv,
  withoutDuplicates,
} from './book-csv.js';
import {
  MAX_AUTHOR_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_TITLE_LENGTH,
} from './book-limits.js';
import { NOT_STARTED } from './reading-progress.js';

const SCIENCE = { id: 'cat-science', name: 'Science' };
const FICTION = { id: 'cat-fiction', name: 'Fiction' };
const CATEGORIES = [SCIENCE, FICTION];

const NO_DETAILS = {
  rating: null,
  notes: null,
  publishedYear: null,
  pageCount: null,
  isbn: null,
};

const csvOf = (...lines: string[]) => lines.join('\r\n');

describe('booksToCsv', () => {
  it('menulis BOM, judul kolom, lalu satu baris per buku dengan label Indonesia', () => {
    const csv = booksToCsv([
      {
        title: 'Cosmos',
        author: 'Carl Sagan',
        status: 'COMPLETED',
        startedOn: new Date('2026-01-03'),
        finishedOn: new Date('2026-01-17'),
        rating: 5,
        notes: '- bab 1\n- "bagus"',
        publishedYear: 1980,
        pageCount: 365,
        isbn: '0394502949',
        category: { name: 'Science' },
        createdAt: new Date('2026-12-01T08:00:00.000Z'),
        updatedAt: new Date('2026-12-02T09:30:00.000Z'),
      },
      {
        title: '=1+1',
        author: 'Penulis, Anonim',
        status: 'WANT_TO_READ',
        startedOn: null,
        finishedOn: null,
        ...NO_DETAILS,
        category: null,
        createdAt: new Date('2026-12-03T10:00:00.000Z'),
        updatedAt: new Date('2026-12-03T10:00:00.000Z'),
      },
    ]);

    expect(csv).toBe(
      '\uFEFF' +
        csvOf(
          'Judul,Penulis,Status,Kategori,Tanggal mulai,Tanggal selesai,Rating,Tahun terbit,Jumlah halaman,ISBN,Catatan,Ditambahkan,Terakhir diubah',
          'Cosmos,Carl Sagan,Selesai dibaca,Science,2026-01-03,2026-01-17,5,1980,365,039450294-9,"\'- bab 1\n- ""bagus""",2026-12-01T08:00:00.000Z,2026-12-02T09:30:00.000Z',
          '\'=1+1,"Penulis, Anonim",Ingin dibaca,,,,,,,,,2026-12-03T10:00:00.000Z,2026-12-03T10:00:00.000Z',
        ) +
        '\r\n',
    );
  });
});

describe('parseBooksCsv', () => {
  it('membaca judul, penulis, status (label atau kode), kategori, dan tanggal baca tanpa membedakan huruf besar/kecil', () => {
    const result = parseBooksCsv(
      csvOf(
        'Judul,Penulis,Status,Kategori,Tanggal mulai,Tanggal selesai,Ditambahkan',
        'Cosmos,Carl Sagan,sedang dibaca,science,2026-01-03,,2026-12-01T08:00:00.000Z',
        'Dune,Frank Herbert,COMPLETED,,2026-01-03,2026-01-17,',
        "'=1+1,Anonim,,FICTION,,,",
      ),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: true,
      books: [
        {
          title: 'Cosmos',
          author: 'Carl Sagan',
          status: 'READING',
          startedOn: '2026-01-03',
          finishedOn: null,
          ...NO_DETAILS,
          categoryId: SCIENCE.id,
        },
        {
          title: 'Dune',
          author: 'Frank Herbert',
          status: 'COMPLETED',
          startedOn: '2026-01-03',
          finishedOn: '2026-01-17',
          ...NO_DETAILS,
          categoryId: null,
        },
        {
          title: '=1+1',
          author: 'Anonim',
          ...NOT_STARTED,
          ...NO_DETAILS,
          categoryId: FICTION.id,
        },
      ],
    });
  });

  it('menerima judul kolom berbahasa Inggris dalam urutan bebas dan mengabaikan kolom lain', () => {
    const result = parseBooksCsv(
      csvOf(
        'Lokasi;Finish Date;Author;Start Date;Title;Status;Notes;Rating;ISBN;Page Count;Published Year',
        'rak 2;2026-01-17;Andrea Hirata;2026-01-03;Laskar Pelangi;COMPLETED;favorit;5;979-3062-79-7;529;2005',
      ),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: true,
      books: [
        {
          title: 'Laskar Pelangi',
          author: 'Andrea Hirata',
          status: 'COMPLETED',
          startedOn: '2026-01-03',
          finishedOn: '2026-01-17',
          rating: 5,
          notes: 'favorit',
          publishedYear: 2005,
          pageCount: 529,
          isbn: '9793062797',
          categoryId: null,
        },
      ],
    });
  });

  it('membaca tanggal yang formatnya sudah diubah Excel', () => {
    const result = parseBooksCsv(
      csvOf(
        'Judul,Penulis,Status,Tanggal mulai,Tanggal selesai',
        'Dune,Frank Herbert,Selesai dibaca,1/3/2026,1/17/2026',
      ),
      CATEGORIES,
    );

    expect(result).toMatchObject({
      ok: true,
      books: [{ startedOn: '2026-01-03', finishedOn: '2026-01-17' }],
    });
  });

  it('menolak tanggal yang tidak dikenal, berarti ganda, atau melanggar aturan tanggal baca', () => {
    const result = parseBooksCsv(
      csvOf(
        'Judul,Penulis,Status,Tanggal mulai,Tanggal selesai',
        'Cosmos,Carl Sagan,Selesai dibaca,kemarin,03/04/2026',
        'Dune,Frank Herbert,Selesai dibaca,2026-01-17,2026-01-03',
        'Emma,Jane Austen,,2026-01-03,',
      ),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: false,
      errors: [
        'Baris 2: Tanggal mulai "kemarin" tidak dikenal (tulis TTTT-BB-HH, misalnya 2026-01-17)',
        'Baris 2: Tanggal selesai "03/04/2026" bisa berarti 2026-04-03 atau 2026-03-04 (tulis TTTT-BB-HH)',
        'Baris 3: Tanggal selesai tidak boleh sebelum tanggal mulai',
        'Baris 4: Tanggal mulai hanya untuk buku yang sedang atau selesai dibaca',
      ],
    });
  });

  it('status yang tidak dikenal tidak memunculkan kesalahan tanggal yang menyesatkan', () => {
    const result = parseBooksCsv(
      csvOf(
        'Judul,Penulis,Status,Tanggal selesai',
        'Dune,Frank Herbert,tamat,2026-01-17',
      ),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: false,
      errors: [
        'Baris 2: Status "tamat" tidak dikenal (pilih Ingin dibaca, Sedang dibaca, atau Selesai dibaca)',
      ],
    });
  });

  it('melewati baris kosong tanpa menggeser nomor baris', () => {
    const result = parseBooksCsv(
      csvOf('Judul,Penulis', 'Dune,Frank Herbert', ',', ',Tanpa Judul'),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: false,
      errors: ['Baris 4: Judul wajib diisi'],
    });
  });

  it('menyebut setiap baris yang salah beserta nomornya', () => {
    const result = parseBooksCsv(
      csvOf(
        'Judul,Penulis,Status,Kategori',
        `${'a'.repeat(201)},${'b'.repeat(151)},,`,
        'Dune,,dibaca,Novel',
      ),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: false,
      errors: [
        'Baris 2: Judul maksimal 200 karakter',
        'Baris 2: Penulis maksimal 150 karakter',
        'Baris 3: Penulis wajib diisi',
        'Baris 3: Status "dibaca" tidak dikenal (pilih Ingin dibaca, Sedang dibaca, atau Selesai dibaca)',
        'Baris 3: Kategori "Novel" tidak dikenal (pilih Fiction atau Science)',
      ],
    });
  });

  it('menerima judul dan penulis sepanjang yang diterima POST /books, termasuk emoji', () => {
    const title = `${'a'.repeat(MAX_TITLE_LENGTH - 1)}❤️`;
    const author = `${'b'.repeat(MAX_AUTHOR_LENGTH - 1)}❤️`;
    expect(maxLength(title, MAX_TITLE_LENGTH)).toBe(true);
    expect(maxLength(author, MAX_AUTHOR_LENGTH)).toBe(true);

    const result = parseBooksCsv(
      csvOf('Judul,Penulis', `${title},${author}`),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: true,
      books: [
        { title, author, ...NOT_STARTED, ...NO_DETAILS, categoryId: null },
      ],
    });
  });

  it('membaca kembali rating, catatan, dan detail buku dari file ekspor tanpa mengubahnya', () => {
    const details = {
      rating: 4,
      notes: '=1+1; "kutip", koma\n\n- baris ketiga',
      publishedYear: 1999,
      pageCount: 99_999,
      isbn: '080442957X',
    };
    const csv = booksToCsv([
      {
        title: 'Cosmos',
        author: 'Carl Sagan',
        status: 'WANT_TO_READ',
        startedOn: null,
        finishedOn: null,
        ...details,
        category: null,
        createdAt: new Date('2026-12-01T08:00:00.000Z'),
        updatedAt: new Date('2026-12-01T08:00:00.000Z'),
      },
    ]);

    expect(parseBooksCsv(csv, CATEGORIES)).toMatchObject({
      ok: true,
      books: [details],
    });
  });

  it('menolak rating, tahun, jumlah halaman, dan ISBN yang tidak valid, termasuk yang diubah Excel', () => {
    vi.useFakeTimers({ now: new Date('2026-12-25T09:00:00.000Z') });

    const result = parseBooksCsv(
      csvOf(
        'Judul,Penulis,Rating,Tahun terbit,Jumlah halaman,ISBN',
        'Dune,Frank Herbert,8,2028,0,9.78979E+12',
        'Emma,Jane Austen,4.5,dua ribu,100000,306406152',
      ),
      CATEGORIES,
    );
    vi.useRealTimers();

    const isbnHint =
      'tidak valid (tulis lengkap dengan tanda hubung, misalnya 978-979-3062-79-2)';
    expect(result).toEqual({
      ok: false,
      errors: [
        'Baris 2: Rating "8" tidak valid (tulis angka 1 sampai 5)',
        'Baris 2: Tahun terbit "2028" tidak valid (tulis angka 1000 sampai 2027)',
        'Baris 2: Jumlah halaman "0" tidak valid (tulis angka 1 sampai 99999)',
        `Baris 2: ISBN "9.78979E+12" ${isbnHint}`,
        'Baris 3: Rating "4.5" tidak valid (tulis angka 1 sampai 5)',
        'Baris 3: Tahun terbit "dua ribu" tidak valid (tulis angka 1000 sampai 2027)',
        'Baris 3: Jumlah halaman "100000" tidak valid (tulis angka 1 sampai 99999)',
        `Baris 3: ISBN "306406152" ${isbnHint}`,
      ],
    });
  });

  it('membatasi panjang catatan seperti POST /books', () => {
    const parseNotes = (notes: string) =>
      parseBooksCsv(
        csvOf('Judul,Penulis,Catatan', `Dune,Frank Herbert,${notes}`),
        CATEGORIES,
      );

    expect(parseNotes('a'.repeat(MAX_NOTES_LENGTH)).ok).toBe(true);
    expect(parseNotes('a'.repeat(MAX_NOTES_LENGTH + 1))).toEqual({
      ok: false,
      errors: ['Baris 2: Catatan maksimal 2000 karakter'],
    });
  });

  it('meringkas kesalahan setelah 10 pesan', () => {
    const rows = Array.from({ length: 12 }, () => ',Penulis');
    const result = parseBooksCsv(csvOf('Judul,Penulis', ...rows), CATEGORIES);

    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors).toHaveLength(11);
    expect(!result.ok && result.errors.at(-1)).toBe('…dan 2 kesalahan lain');
  });

  it.each([
    [
      'Nama,Penulis\nDune,Frank Herbert',
      'Kolom "Judul" dan "Penulis" wajib ada di baris pertama',
    ],
    ['Judul,Penulis\n', 'File CSV tidak berisi buku'],
    ['', 'Kolom "Judul" dan "Penulis" wajib ada di baris pertama'],
    [
      'Judul,Penulis\n"Dune,Frank Herbert',
      'File CSV tidak valid: tanda kutip tidak ditutup',
    ],
  ])('menolak %j', (csv, message) => {
    expect(parseBooksCsv(csv, CATEGORIES)).toEqual({
      ok: false,
      errors: [message],
    });
  });

  it(`menolak lebih dari ${MAX_IMPORTED_BOOKS} buku`, () => {
    const rows = Array.from(
      { length: MAX_IMPORTED_BOOKS + 1 },
      (_, i) => `Buku ${i},Penulis`,
    );

    expect(parseBooksCsv(csvOf('Judul,Penulis', ...rows), CATEGORIES)).toEqual({
      ok: false,
      errors: ['File CSV berisi lebih dari 500 buku'],
    });
  });
});

describe('withoutDuplicates', () => {
  it('melewati buku yang sudah ada dan buku yang berulang di file, tanpa membedakan huruf besar/kecil', () => {
    const books = [
      { title: 'DUNE', author: 'frank herbert', categoryId: null },
      { title: 'Cosmos', author: 'Carl Sagan', categoryId: null },
      { title: 'cosmos', author: 'CARL SAGAN', categoryId: null },
    ];

    expect(
      withoutDuplicates(books, [{ title: 'Dune', author: 'Frank Herbert' }]),
    ).toEqual([{ title: 'Cosmos', author: 'Carl Sagan', categoryId: null }]);
  });
});
