import { hyphenateIsbn, isIsbn, normalizeIsbn } from './isbn.js';

const ISBN_13 = '9789793062792';
const ISBN_10 = '9793062797';
const ISBN_10_WITH_X = '080442957X';

describe('normalizeIsbn', () => {
  it.each([
    ['tanda hubung', '978-979-3062-79-2', ISBN_13],
    ['spasi', ' 978 979 3062 79 2 ', ISBN_13],
    [
      'tanda hubung khusus dari halaman web',
      '978\u2011979\u20133062\u201479\u20102',
      ISBN_13,
    ],
    ['huruf x kecil', '0-8044-2957-x', ISBN_10_WITH_X],
  ])('membuang %s', (_name, text, isbn) => {
    expect(normalizeIsbn(text)).toBe(isbn);
  });
});

describe('isIsbn', () => {
  it.each([ISBN_13, '9791090636071', ISBN_10, ISBN_10_WITH_X])(
    'menerima %s',
    (isbn) => {
      expect(isIsbn(isbn)).toBe(true);
    },
  );

  it.each([
    ['digit pemeriksa ISBN-13 salah', '9789793062793'],
    ['digit pemeriksa ISBN-10 salah', '9793062798'],
    ['dua angka tertukar', '9789793026792'],
    ['kurang satu angka', '978979306279'],
    ['nol di depan hilang', '306406152'],
    ['X selain di akhir', 'X804429570'],
    ['barcode produk yang bukan buku', '8992761002015'],
    ['ISBN yang diubah Excel', '9.78979E+12'],
    ['kosong', ''],
    ['bukan teks', 9789793062792],
    ['null', null],
  ])('menolak %s', (_name, value) => {
    expect(isIsbn(value)).toBe(false);
  });
});

describe('hyphenateIsbn', () => {
  it.each([
    [ISBN_13, '978-9793062792'],
    ['0306406152', '030640615-2'],
    [ISBN_10_WITH_X, '080442957-X'],
  ])('%s → %s, dan terbaca kembali', (isbn, hyphenated) => {
    expect(hyphenateIsbn(isbn)).toBe(hyphenated);
    expect(normalizeIsbn(hyphenated)).toBe(isbn);
  });
});
