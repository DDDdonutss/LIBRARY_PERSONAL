import { describe, expect, it } from 'vitest';
import { changedFields, NO_CATEGORY, toBookFormValues, toBookInput } from './bookInput';
import type { Book } from './types';

const BOOK: Book = {
  id: 'a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607',
  title: 'Clean Code',
  author: 'Robert C. Martin',
  status: 'READING',
  categoryId: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e',
  category: { id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e', name: 'Technology' },
  createdAt: '2026-11-13T08:20:00.000Z',
  updatedAt: '2026-11-13T08:25:00.000Z',
};

describe('toBookInput', () => {
  it('membuang spasi di awal dan akhir judul serta penulis', () => {
    expect(
      toBookInput({
        title: '  Dune ',
        author: ' Frank Herbert  ',
        status: 'WANT_TO_READ',
        categoryId: BOOK.categoryId!,
      }),
    ).toEqual({
      title: 'Dune',
      author: 'Frank Herbert',
      status: 'WANT_TO_READ',
      categoryId: BOOK.categoryId,
    });
  });

  it('"Tanpa kategori" dikirim sebagai null, bukan string kosong', () => {
    const input = toBookInput({
      title: 'Dune',
      author: 'Frank Herbert',
      status: 'WANT_TO_READ',
      categoryId: NO_CATEGORY,
    });

    expect(input.categoryId).toBeNull();
  });
});

describe('toBookFormValues', () => {
  it('buku tanpa kategori menjadi pilihan "Tanpa kategori"', () => {
    expect(toBookFormValues({ ...BOOK, categoryId: null, category: null })).toEqual({
      title: 'Clean Code',
      author: 'Robert C. Martin',
      status: 'READING',
      categoryId: '',
    });
  });
});

describe('changedFields', () => {
  const unchanged = {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    status: 'READING' as const,
    categoryId: BOOK.categoryId,
  };

  it('tidak ada yang berubah → tidak ada field yang dikirim', () => {
    expect(changedFields(BOOK, unchanged)).toEqual({});
  });

  it('hanya field yang berubah yang dikirim', () => {
    expect(
      changedFields(BOOK, { ...unchanged, title: 'Clean Code 2nd', status: 'COMPLETED' }),
    ).toEqual({ title: 'Clean Code 2nd', status: 'COMPLETED' });
  });

  it('menghapus kategori dikirim sebagai categoryId null', () => {
    expect(changedFields(BOOK, { ...unchanged, categoryId: null })).toEqual({
      categoryId: null,
    });
  });
});
