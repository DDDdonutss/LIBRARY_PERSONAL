import { describe, expect, it } from 'vitest';
import { isIsbn, normalizeIsbn } from './isbn';

const ISBN_13 = '9789793062792';
const ISBN_10_WITH_X = '080442957X';

describe('normalizeIsbn', () => {
  it.each([
    ['tanda hubung', '978-979-3062-79-2', ISBN_13],
    ['spasi', ' 978 979 3062 79 2 ', ISBN_13],
    ['tanda hubung khusus dari halaman web', '978\u2011979\u20133062\u201479\u20102', ISBN_13],
    ['huruf x kecil', '0-8044-2957-x', ISBN_10_WITH_X],
  ])('membuang %s', (_name, text, isbn) => {
    expect(normalizeIsbn(text)).toBe(isbn);
  });
});

describe('isIsbn', () => {
  it.each([ISBN_13, '9791090636071', '9793062797', ISBN_10_WITH_X])('menerima %s', (isbn) => {
    expect(isIsbn(isbn)).toBe(true);
  });

  it.each([
    ['digit pemeriksa ISBN-13 salah', '9789793062793'],
    ['digit pemeriksa ISBN-10 salah', '9793062798'],
    ['dua angka tertukar', '9789793026792'],
    ['kurang satu angka', '978979306279'],
    ['X selain di akhir', 'X804429570'],
    ['barcode produk yang bukan buku', '8992761002015'],
    ['kosong', ''],
  ])('menolak %s', (_name, isbn) => {
    expect(isIsbn(isbn)).toBe(false);
  });
});
