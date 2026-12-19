import { describe, expect, it } from 'vitest';
import {
  bookListHref,
  hasActiveFilters,
  parseBookListQuery,
  withoutFilters,
  type BookListQuery,
} from './bookListQuery';

const CATEGORY_ID = '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e';

const FIRST_PAGE_UNFILTERED: BookListQuery = {
  page: 1,
  search: '',
  status: '',
  categoryId: '',
  sort: 'newest',
};

const parse = (queryString: string) => parseBookListQuery(new URLSearchParams(queryString));

describe('parseBookListQuery', () => {
  it('alamat tanpa parameter menghasilkan halaman pertama tanpa filter, urut terbaru', () => {
    expect(parse('')).toEqual(FIRST_PAGE_UNFILTERED);
  });

  it('membaca halaman, pencarian, status, kategori, dan urutan yang valid', () => {
    expect(
      parse(`search=%20clean%20&status=READING&categoryId=${CATEGORY_ID}&sort=author&page=3`),
    ).toEqual({
      page: 3,
      search: 'clean',
      status: 'READING',
      categoryId: CATEGORY_ID,
      sort: 'author',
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

  it.each(['', 'judul', 'TITLE'])('sort=%j yang ditolak backend diganti urutan terbaru', (sort) => {
    expect(parse(`sort=${sort}`).sort).toBe('newest');
  });

  it('pencarian dipotong menjadi 200 karakter, batas backend', () => {
    expect(parse(`search=${'a'.repeat(250)}`).search).toHaveLength(200);
  });
});

describe('hasActiveFilters', () => {
  it('pindah halaman dan mengganti urutan bukan filter', () => {
    expect(hasActiveFilters({ ...FIRST_PAGE_UNFILTERED, page: 3, sort: 'title' })).toBe(false);
  });

  it.each<Partial<BookListQuery>>([
    { search: 'dune' },
    { status: 'READING' },
    { categoryId: CATEGORY_ID },
  ])('%o adalah filter', (filter) => {
    expect(hasActiveFilters({ ...FIRST_PAGE_UNFILTERED, ...filter })).toBe(true);
  });
});

describe('withoutFilters', () => {
  it('mengosongkan pencarian dan filter, kembali ke halaman 1, tetapi mempertahankan urutan', () => {
    expect(
      withoutFilters({
        page: 3,
        search: 'dune',
        status: 'READING',
        categoryId: CATEGORY_ID,
        sort: 'author',
      }),
    ).toEqual({ ...FIRST_PAGE_UNFILTERED, sort: 'author' });
  });
});

describe('bookListHref', () => {
  it('tanpa filter di halaman pertama dengan urutan terbaru → /books', () => {
    expect(bookListHref(FIRST_PAGE_UNFILTERED)).toBe('/books');
  });

  it('hanya menulis parameter yang terisi', () => {
    expect(
      bookListHref({ ...FIRST_PAGE_UNFILTERED, search: 'clean code', status: 'READING' }),
    ).toBe('/books?search=clean+code&status=READING');
  });

  it('menulis urutan selain terbaru, lalu halaman, setelah filter', () => {
    expect(
      bookListHref({
        page: 2,
        search: '',
        status: 'COMPLETED',
        categoryId: CATEGORY_ID,
        sort: 'title',
      }),
    ).toBe(`/books?status=COMPLETED&categoryId=${CATEGORY_ID}&sort=title&page=2`);
  });

  it('hasilnya terbaca kembali menjadi kueri yang sama', () => {
    const query: BookListQuery = {
      page: 4,
      search: 'ilmu & teknologi',
      status: 'WANT_TO_READ',
      categoryId: CATEGORY_ID,
      sort: 'author',
    };

    expect(parse(bookListHref(query).split('?')[1])).toEqual(query);
  });
});
