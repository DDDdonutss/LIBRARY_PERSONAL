import { describe, expect, it } from 'vitest';
import { WHOLE_COLLECTION } from './bookListQuery';
import { describeFilters, readingDays, reportNumber, statusTotals } from './bookReport';
import type { BookStatus } from './types';

describe('reportNumber', () => {
  it('memakai tanggal cetak', () => {
    expect(reportNumber('2026-12-23')).toBe('PL-20261223');
  });
});

describe('readingDays', () => {
  it.each([
    ['2026-01-03', '2026-01-17', 15],
    ['2026-01-03', '2026-01-03', 1],
    ['2025-12-31', '2026-01-01', 2],
    ['2024-02-28', '2024-03-01', 3],
  ])('%s sampai %s = %i hari, hari pertama dan terakhir ikut dihitung', (startedOn, finishedOn, days) => {
    expect(readingDays({ startedOn, finishedOn })).toBe(days);
  });

  it.each([
    [{ startedOn: '2026-01-03', finishedOn: null }],
    [{ startedOn: null, finishedOn: '2026-01-17' }],
  ])('tidak bisa dihitung bila salah satu tanggal kosong: %j', (dates) => {
    expect(readingDays(dates)).toBeNull();
  });
});

describe('statusTotals', () => {
  it('menghitung buku per status, yang selesai dulu, tanpa status yang kosong', () => {
    const statuses: BookStatus[] = ['WANT_TO_READ', 'COMPLETED', 'COMPLETED'];

    expect(statusTotals(statuses.map((status) => ({ status })))).toEqual([
      { status: 'COMPLETED', count: 2 },
      { status: 'WANT_TO_READ', count: 1 },
    ]);
  });
});

describe('describeFilters', () => {
  const FICTION = { id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e', name: 'Fiction' };

  it('tanpa filter tidak ada yang perlu dijelaskan', () => {
    expect(describeFilters(WHOLE_COLLECTION, [FICTION])).toEqual([]);
  });

  it('menyebut setiap filter yang dipakai', () => {
    expect(
      describeFilters(
        { ...WHOLE_COLLECTION, status: 'READING', categoryId: FICTION.id, search: 'dune' },
        [FICTION],
      ),
    ).toEqual(['Sedang dibaca', 'Kategori Fiction', 'Pencarian "dune"']);
  });

  it('menyebut filter buku tanpa kategori', () => {
    expect(describeFilters({ ...WHOLE_COLLECTION, categoryId: 'none' }, [FICTION])).toEqual([
      'Tanpa kategori',
    ]);
  });

  it('tahun selesai sudah berarti selesai dibaca, jadi statusnya tidak diulang', () => {
    expect(
      describeFilters({ ...WHOLE_COLLECTION, status: 'COMPLETED', finishedYear: '2026' }, []),
    ).toEqual(['Selesai dibaca tahun 2026']);
  });
});
