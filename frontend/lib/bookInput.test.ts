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
  categoryId: BOOK.categoryId!,
};

describe('toBookInput', () => {
  it('membuang spasi di awal dan akhir judul serta penulis', () => {
    expect(toBookInput({ ...VALUES, title: '  Dune ', author: ' Frank Herbert  ' })).toEqual({
      title: 'Dune',
      author: 'Frank Herbert',
      status: 'COMPLETED',
      startedOn: '2026-01-03',
      finishedOn: '2026-01-17',
      categoryId: BOOK.categoryId,
    });
  });

  it('kategori dan tanggal yang kosong dikirim sebagai null, bukan string kosong', () => {
    expect(
      toBookInput({ ...VALUES, startedOn: '', finishedOn: '', categoryId: NO_CATEGORY }),
    ).toMatchObject({ startedOn: null, finishedOn: null, categoryId: null });
  });

  it.each([
    ['READING', { startedOn: '2026-01-03', finishedOn: null }],
    ['WANT_TO_READ', { startedOn: null, finishedOn: null }],
  ] as const)('status %s hanya mengirim tanggal yang berlaku untuknya', (status, dates) => {
    expect(toBookInput({ ...VALUES, status })).toMatchObject(dates);
  });
});

describe('toBookFormValues', () => {
  it('kategori dan tanggal yang tidak ada menjadi isian kosong', () => {
    expect(toBookFormValues({ ...BOOK, categoryId: null, category: null })).toEqual({
      title: 'Clean Code',
      author: 'Robert C. Martin',
      status: 'READING',
      startedOn: '2026-01-03',
      finishedOn: '',
      categoryId: '',
    });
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
      }),
    ).toEqual({ title: 'Clean Code 2nd', status: 'COMPLETED', finishedOn: '2026-01-17' });
  });

  it('menghapus kategori dan tanggal dikirim sebagai null', () => {
    expect(changedFields(BOOK, { ...unchanged, startedOn: null, categoryId: null })).toEqual({
      startedOn: null,
      categoryId: null,
    });
  });
});
