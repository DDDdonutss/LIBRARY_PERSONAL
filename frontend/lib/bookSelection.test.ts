import { describe, expect, it } from 'vitest';
import {
  canSelectMore,
  EMPTY_SELECTION,
  isPageSelected,
  refreshSelected,
  selectBooks,
  toggleBook,
  togglePage,
} from './bookSelection';
import type { Book, BookList } from './types';

const book = (id: string, changes: Partial<Book> = {}) => ({ id, title: id, ...changes }) as Book;

const DUNE = book('dune');
const COSMOS = book('cosmos');
const EMMA = book('emma');
const PAGE = [DUNE, COSMOS];

const idsOf = (selection: ReadonlyMap<string, Book>) => [...selection.keys()];

describe('toggleBook', () => {
  it('memilih lalu membatalkan satu buku tanpa mengubah pilihan sebelumnya', () => {
    const one = toggleBook(EMPTY_SELECTION, DUNE);
    const two = toggleBook(one, COSMOS);

    expect(idsOf(two)).toEqual(['dune', 'cosmos']);
    expect(idsOf(toggleBook(two, DUNE))).toEqual(['cosmos']);
    expect(idsOf(one)).toEqual(['dune']);
    expect(EMPTY_SELECTION.size).toBe(0);
  });
});

describe('togglePage', () => {
  it('halaman yang baru terpilih sebagian menjadi terpilih semua', () => {
    expect(idsOf(togglePage(selectBooks([COSMOS]), PAGE)).sort()).toEqual(['cosmos', 'dune']);
  });

  it('buku di halaman lain yang sudah dipilih tetap dipilih', () => {
    expect(idsOf(togglePage(selectBooks([EMMA, DUNE]), PAGE)).sort()).toEqual([
      'cosmos',
      'dune',
      'emma',
    ]);
  });

  it('halaman yang sudah terpilih semua mengosongkan seluruh pilihan, termasuk yang tidak terlihat', () => {
    expect(togglePage(selectBooks([...PAGE, EMMA]), PAGE).size).toBe(0);
  });
});

describe('isPageSelected', () => {
  it('benar hanya bila setiap buku di halaman dipilih', () => {
    expect(isPageSelected(selectBooks([...PAGE, EMMA]), PAGE)).toBe(true);
    expect(isPageSelected(selectBooks([DUNE]), PAGE)).toBe(false);
  });
});

describe('canSelectMore', () => {
  const listOf = (total: number): BookList => ({
    data: PAGE,
    meta: { page: 1, limit: PAGE.length, total, totalPages: Math.ceil(total / PAGE.length) },
  });

  it('benar bila seluruh halaman dipilih dan daftarnya masih punya buku lain', () => {
    expect(canSelectMore(selectBooks(PAGE), listOf(3))).toBe(true);
  });

  it('salah bila halaman baru terpilih sebagian', () => {
    expect(canSelectMore(selectBooks([DUNE]), listOf(3))).toBe(false);
  });

  it('salah bila semua buku di daftar sudah dipilih', () => {
    expect(canSelectMore(selectBooks(PAGE), listOf(2))).toBe(false);
  });
});

describe('refreshSelected', () => {
  it('memakai data terbaru buku yang dipilih', () => {
    const updated = book('dune', { finishedOn: '2026-12-25' });

    expect(refreshSelected(selectBooks(PAGE), updated).get('dune')).toBe(updated);
  });

  it('tidak ikut memilih buku yang tidak dipilih', () => {
    expect(idsOf(refreshSelected(selectBooks([DUNE]), EMMA))).toEqual(['dune']);
  });
});
