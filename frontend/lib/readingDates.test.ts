import { describe, expect, it } from 'vitest';
import { dateLossWarning, readingDateSummary } from './readingDates';

const FINISHED = {
  title: 'Laskar Pelangi',
  startedOn: '2026-01-03',
  finishedOn: '2026-01-17',
};

describe('dateLossWarning', () => {
  it('kembali ke "Sedang dibaca" menyebut tanggal selesai yang akan terhapus', () => {
    expect(dateLossWarning(FINISHED, 'READING')).toBe(
      'Mengubah status "Laskar Pelangi" menjadi "Sedang dibaca" akan menghapus tanggal selesai (17 Jan 2026). Lanjutkan?',
    );
  });

  it('kembali ke "Ingin dibaca" menyebut kedua tanggal', () => {
    expect(dateLossWarning(FINISHED, 'WANT_TO_READ')).toBe(
      'Mengubah status "Laskar Pelangi" menjadi "Ingin dibaca" akan menghapus tanggal mulai (3 Jan 2026) dan tanggal selesai (17 Jan 2026). Lanjutkan?',
    );
  });

  it('tidak ada tanggal yang terhapus → tidak perlu bertanya', () => {
    const withoutDates = { ...FINISHED, startedOn: null, finishedOn: null };

    expect(dateLossWarning(FINISHED, 'COMPLETED')).toBeNull();
    expect(dateLossWarning(withoutDates, 'WANT_TO_READ')).toBeNull();
  });
});

describe('readingDateSummary', () => {
  it('mendahulukan tanggal selesai, lalu tanggal mulai', () => {
    expect(readingDateSummary(FINISHED)).toBe('Selesai 17 Jan 2026');
    expect(readingDateSummary({ ...FINISHED, finishedOn: null })).toBe('Mulai 3 Jan 2026');
  });

  it('kosong untuk buku tanpa tanggal', () => {
    expect(readingDateSummary({ startedOn: null, finishedOn: null })).toBe('');
  });
});
