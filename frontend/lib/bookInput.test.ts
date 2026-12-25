import { describe, expect, it } from 'vitest';
import {
  changedFields,
  EMPTY_BOOK_VALUES,
  NO_CATEGORY,
  statusChange,
  toBookFormValues,
  toBookInput,
  withEdits,
  type BookFormValues,
} from './bookInput';
import type { Book } from './types';

const TODAY = '2026-12-24';

const BOOK: Book = {
  id: 'a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607',
  title: 'Clean Code',
  author: 'Robert C. Martin',
  status: 'READING',
  startedOn: '2026-01-03',
  finishedOn: null,
  rating: 4,
  notes: 'Bab 2 tentang nama\n\n- baca ulang',
  publishedYear: 2008,
  pageCount: 464,
  isbn: '9780132350884',
  categoryId: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e',
  category: { id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e', name: 'Technology' },
  createdAt: '2026-11-13T08:20:00.000Z',
  updatedAt: '2026-11-13T08:25:00.000Z',
};

const VALUES: BookFormValues = {
  title: 'Dune',
  author: 'Frank Herbert',
  status: 'COMPLETED',
  startedOn: '2026-01-03',
  finishedOn: '2026-01-17',
  rating: 5,
  notes: 'Pinjam seri keduanya',
  publishedYear: '1965',
  pageCount: '412',
  isbn: '9780441172719',
  categoryId: BOOK.categoryId!,
};

describe('toBookInput', () => {
  it('membuang spasi di awal dan akhir, dan tanda hubung ISBN', () => {
    expect(
      toBookInput({
        ...VALUES,
        title: '  Dune ',
        author: ' Frank Herbert  ',
        notes: '\n Pinjam seri keduanya \n',
        publishedYear: ' 1965',
        pageCount: '412 ',
        isbn: ' 978-0-441-17271-9 ',
      }),
    ).toEqual({
      title: 'Dune',
      author: 'Frank Herbert',
      status: 'COMPLETED',
      startedOn: '2026-01-03',
      finishedOn: '2026-01-17',
      rating: 5,
      notes: 'Pinjam seri keduanya',
      publishedYear: 1965,
      pageCount: 412,
      isbn: '9780441172719',
      categoryId: BOOK.categoryId,
    });
  });

  it.each(['', '   '])('isian opsional %j dikirim sebagai null, bukan string kosong', (blank) => {
    expect(
      toBookInput({
        ...VALUES,
        startedOn: '',
        finishedOn: '',
        rating: null,
        notes: blank,
        publishedYear: blank,
        pageCount: blank,
        isbn: blank,
        categoryId: NO_CATEGORY,
      }),
    ).toMatchObject({
      startedOn: null,
      finishedOn: null,
      rating: null,
      notes: null,
      publishedYear: null,
      pageCount: null,
      isbn: null,
      categoryId: null,
    });
  });

  it.each(['dua ribu', '1.200', '1e3', '-5', '12,5'])(
    'angka %j yang tidak bisa dibaca menjadi NaN, bukan null yang menghapus isinya',
    (text) => {
      expect(toBookInput({ ...VALUES, publishedYear: text, pageCount: text })).toMatchObject({
        publishedYear: NaN,
        pageCount: NaN,
      });
    },
  );

  it.each([
    ['READING', { startedOn: '2026-01-03', finishedOn: null }],
    ['WANT_TO_READ', { startedOn: null, finishedOn: null }],
  ] as const)('status %s hanya mengirim tanggal yang berlaku untuknya', (status, dates) => {
    expect(toBookInput({ ...VALUES, status })).toMatchObject(dates);
  });
});

describe('toBookFormValues', () => {
  it('data yang tidak ada menjadi isian kosong', () => {
    expect(
      toBookFormValues({
        ...BOOK,
        rating: null,
        notes: null,
        publishedYear: null,
        pageCount: null,
        isbn: null,
        categoryId: null,
        category: null,
      }),
    ).toEqual({
      ...EMPTY_BOOK_VALUES,
      title: 'Clean Code',
      author: 'Robert C. Martin',
      status: 'READING',
      startedOn: '2026-01-03',
    });
  });

  it('dikirim kembali tanpa diubah menghasilkan data yang sama', () => {
    expect(changedFields(BOOK, toBookInput(toBookFormValues(BOOK)))).toEqual({});
  });
});

describe('withEdits', () => {
  const saved = toBookFormValues(BOOK);
  const wanted: BookFormValues = { ...EMPTY_BOOK_VALUES, title: 'Dune', author: 'Frank Herbert' };

  it('tanpa perubahan status, tanggal tersimpan dibiarkan', () => {
    expect(withEdits(saved, { title: 'Clean Code 2nd' }, TODAY)).toEqual({
      ...saved,
      title: 'Clean Code 2nd',
    });
  });

  it('buku selesai tanpa tanggal tidak diisi otomatis saat hanya judulnya yang diubah', () => {
    const undated = { ...saved, status: 'COMPLETED' as const, startedOn: '', finishedOn: '' };

    expect(withEdits(undated, { title: 'Clean Code 2nd' }, TODAY)).toEqual({
      ...undated,
      title: 'Clean Code 2nd',
    });
  });

  it('menjadi sedang dibaca mengisi tanggal mulai dengan hari ini', () => {
    expect(withEdits(wanted, { status: 'READING' }, TODAY)).toMatchObject({
      startedOn: TODAY,
      finishedOn: '',
    });
  });

  it('menjadi selesai dibaca mengisi tanggal selesai dan mempertahankan tanggal mulai', () => {
    expect(withEdits(saved, { status: 'COMPLETED' }, TODAY)).toMatchObject({
      startedOn: '2026-01-03',
      finishedOn: TODAY,
    });
  });

  it('langsung selesai dibaca tidak mengarang tanggal mulai', () => {
    expect(withEdits(wanted, { status: 'COMPLETED' }, TODAY)).toMatchObject({
      startedOn: '',
      finishedOn: TODAY,
    });
  });

  it('batal mengganti status mengembalikan tanggal seperti semula', () => {
    const finished = { ...saved, status: 'COMPLETED' as const, startedOn: '', finishedOn: '2026-01-17' };

    expect(withEdits(finished, { status: 'READING' }, TODAY).startedOn).toBe(TODAY);
    expect(withEdits(finished, { status: 'COMPLETED' }, TODAY)).toEqual(finished);
  });

  it('tanggal yang diketik atau dikosongkan sendiri tidak ditimpa', () => {
    expect(
      withEdits(saved, { status: 'COMPLETED', finishedOn: '2026-01-17' }, TODAY).finishedOn,
    ).toBe('2026-01-17');
    expect(withEdits(saved, { status: 'COMPLETED', finishedOn: '' }, TODAY).finishedOn).toBe('');
  });
});

describe('statusChange', () => {
  it('selesai dibaca mengirim status dan tanggal selesai hari ini', () => {
    expect(statusChange(BOOK, 'COMPLETED', TODAY)).toEqual({
      status: 'COMPLETED',
      finishedOn: TODAY,
    });
  });

  it('kembali ke sedang dibaca hanya menghapus tanggal selesai', () => {
    const finished: Book = { ...BOOK, status: 'COMPLETED', finishedOn: '2026-01-17' };

    expect(statusChange(finished, 'READING', TODAY)).toEqual({
      status: 'READING',
      finishedOn: null,
    });
  });

  it('kembali ke ingin dibaca menghapus tanggal yang tidak berlaku lagi', () => {
    expect(statusChange(BOOK, 'WANT_TO_READ', TODAY)).toEqual({
      status: 'WANT_TO_READ',
      startedOn: null,
    });
  });
});

describe('changedFields', () => {
  const unchanged = {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    status: 'READING' as const,
    startedOn: '2026-01-03',
    finishedOn: null,
    rating: BOOK.rating,
    notes: BOOK.notes,
    publishedYear: BOOK.publishedYear,
    pageCount: BOOK.pageCount,
    isbn: BOOK.isbn,
    categoryId: BOOK.categoryId,
  };

  it('tidak ada yang berubah → tidak ada field yang dikirim', () => {
    expect(changedFields(BOOK, unchanged)).toEqual({});
  });

  it('hanya field yang berubah yang dikirim', () => {
    expect(
      changedFields(BOOK, {
        ...unchanged,
        title: 'Clean Code 2nd',
        status: 'COMPLETED',
        finishedOn: '2026-01-17',
        rating: 5,
      }),
    ).toEqual({
      title: 'Clean Code 2nd',
      status: 'COMPLETED',
      finishedOn: '2026-01-17',
      rating: 5,
    });
  });

  it('data yang dihapus dikirim sebagai null', () => {
    const cleared = { startedOn: null, rating: null, notes: null, isbn: null, categoryId: null };

    expect(changedFields(BOOK, { ...unchanged, ...cleared })).toEqual(cleared);
  });
});
