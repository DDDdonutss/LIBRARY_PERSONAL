import { describe, expect, it } from 'vitest';
import {
  bookListHref,
  hasActiveFilters,
  parseBookListQuery,
  type BookListQuery,
} from './bookListQuery';

const CATEGORY_ID = '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e';

const parse = (queryString: string) => parseBookListQuery(new URLSearchParams(queryString));

describe('parseBookListQuery', () => {
  it('alamat tanpa parameter menghasilkan daftar halaman pertama tanpa filter', () => {
    expect(parse('')).toEqual({ page: 1, search: '', status: '', categoryId: '' });
  });

  it('membaca halaman, pencarian, status, dan kategori yang valid', () => {
    expect(parse(`search=%20clean%20&status=READING&categoryId=${CATEGORY_ID}&page=3`)).toEqual({
      page: 3,
      search: 'clean',
      status: 'READING',
      categoryId: CATEGORY_ID,
    });
  });

  it.each(['0', '-1', '1.5', '1e3', 'abc', '', '90071992547410'])(
    'page=%s yang ditolak backend diganti halaman 1',
    (page) => {
      expect(parse(`page=${page}`).page).toBe(1);
    },
  );

  it('page terbesar yang diterima backend tetap dipakai', () => {
    expect(parse('page=90071992547409').page).toBe(90071992547409);
  });

  it('status dan kategori yang tidak dikenal diabaikan', () => {
    expect(parse('status=DIBACA&categoryId=bukan-uuid')).toMatchObject({
      status: '',
      categoryId: '',
    });
  });

  it('pencarian dipotong menjadi 200 karakter, batas backend', () => {
    expect(parse(`search=${'a'.repeat(250)}`).search).toHaveLength(200);
  });
});

describe('hasActiveFilters', () => {
  const unfiltered: BookListQuery = { page: 3, search: '', status: '', categoryId: '' };

  it('pindah halaman saja bukan filter', () => {
    expect(hasActiveFilters(unfiltered)).toBe(false);
  });

  it.each<Partial<BookListQuery>>([
    { search: 'dune' },
    { status: 'READING' },
    { categoryId: CATEGORY_ID },
  ])('%o adalah filter', (filter) => {
    expect(hasActiveFilters({ ...unfiltered, ...filter })).toBe(true);
  });
});

describe('bookListHref', () => {
  it('tanpa filter di halaman pertama → /books', () => {
    expect(bookListHref({ page: 1, search: '', status: '', categoryId: '' })).toBe('/books');
  });

  it('hanya menulis parameter yang terisi', () => {
    expect(
      bookListHref({ page: 1, search: 'clean code', status: 'READING', categoryId: '' }),
    ).toBe('/books?search=clean+code&status=READING');
  });

  it('menulis halaman setelah filter bila bukan halaman pertama', () => {
    expect(
      bookListHref({ page: 2, search: '', status: 'COMPLETED', categoryId: CATEGORY_ID }),
    ).toBe(`/books?status=COMPLETED&categoryId=${CATEGORY_ID}&page=2`);
  });

  it('hasilnya terbaca kembali menjadi kueri yang sama', () => {
    const query = { page: 4, search: 'ilmu & teknologi', status: 'WANT_TO_READ' as const, categoryId: CATEGORY_ID };

    expect(parse(bookListHref(query).split('?')[1])).toEqual(query);
  });
});
