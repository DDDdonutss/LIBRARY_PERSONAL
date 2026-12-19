import { maxLength } from 'class-validator';
import {
  booksToCsv,
  MAX_IMPORTED_BOOKS,
  parseBooksCsv,
  withoutDuplicates,
} from './book-csv.js';
import { MAX_AUTHOR_LENGTH, MAX_TITLE_LENGTH } from './book-limits.js';

const SCIENCE = { id: 'cat-science', name: 'Science' };
const FICTION = { id: 'cat-fiction', name: 'Fiction' };
const CATEGORIES = [SCIENCE, FICTION];

const csvOf = (...lines: string[]) => lines.join('\r\n');

describe('booksToCsv', () => {
  it('menulis BOM, judul kolom, lalu satu baris per buku dengan label Indonesia', () => {
    const csv = booksToCsv([
      {
        title: 'Cosmos',
        author: 'Carl Sagan',
        status: 'READING',
        category: { name: 'Science' },
        createdAt: new Date('2026-12-01T08:00:00.000Z'),
        updatedAt: new Date('2026-12-02T09:30:00.000Z'),
      },
      {
        title: '=1+1',
        author: 'Penulis, Anonim',
        status: 'WANT_TO_READ',
        category: null,
        createdAt: new Date('2026-12-03T10:00:00.000Z'),
        updatedAt: new Date('2026-12-03T10:00:00.000Z'),
      },
    ]);

    expect(csv).toBe(
      '\uFEFF' +
        csvOf(
          'Judul,Penulis,Status,Kategori,Ditambahkan,Terakhir diubah',
          'Cosmos,Carl Sagan,Sedang dibaca,Science,2026-12-01T08:00:00.000Z,2026-12-02T09:30:00.000Z',
          '\'=1+1,"Penulis, Anonim",Ingin dibaca,,2026-12-03T10:00:00.000Z,2026-12-03T10:00:00.000Z',
        ) +
        '\r\n',
    );
  });
});

describe('parseBooksCsv', () => {
  it('membaca judul, penulis, status (label atau kode), dan kategori tanpa membedakan huruf besar/kecil', () => {
    const result = parseBooksCsv(
      csvOf(
        'Judul,Penulis,Status,Kategori,Ditambahkan',
        'Cosmos,Carl Sagan,sedang dibaca,science,2026-12-01T08:00:00.000Z',
        'Dune,Frank Herbert,COMPLETED,,',
        "'=1+1,Anonim,,FICTION,",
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
          categoryId: SCIENCE.id,
        },
        {
          title: 'Dune',
          author: 'Frank Herbert',
          status: 'COMPLETED',
          categoryId: null,
        },
        {
          title: '=1+1',
          author: 'Anonim',
          status: undefined,
          categoryId: FICTION.id,
        },
      ],
    });
  });

  it('menerima judul kolom berbahasa Inggris dalam urutan bebas dan mengabaikan kolom lain', () => {
    const result = parseBooksCsv(
      csvOf('Catatan;Author;Title', 'favorit;Andrea Hirata;Laskar Pelangi'),
      CATEGORIES,
    );

    expect(result).toEqual({
      ok: true,
      books: [
        {
          title: 'Laskar Pelangi',
          author: 'Andrea Hirata',
          status: undefined,
          categoryId: null,
        },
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
      books: [{ title, author, categoryId: null }],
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
