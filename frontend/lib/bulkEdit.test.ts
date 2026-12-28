import { describe, expect, it } from 'vitest';
import {
  bulkSummary,
  datesLostWarning,
  deleteQuestion,
  emptyDatesNote,
  NO_BULK_EDIT,
  toBulkChanges,
  validateBulkEdit,
} from './bulkEdit';
import type { Book } from './types';

const FINISHED = { startedOn: '2026-01-03', finishedOn: '2026-01-17' } as Book;
const STARTED = { startedOn: '2026-01-03', finishedOn: null } as Book;
const UNDATED = { startedOn: null, finishedOn: null } as Book;
const BOOKS = [FINISHED, STARTED, UNDATED];

describe('toBulkChanges', () => {
  it('hanya mengirim yang dipilih', () => {
    expect(toBulkChanges(NO_BULK_EDIT)).toEqual({});
    expect(toBulkChanges({ status: 'READING', categoryId: '' })).toEqual({ status: 'READING' });
    expect(toBulkChanges({ status: '', categoryId: 'cat-1' })).toEqual({ categoryId: 'cat-1' });
  });

  it('"Tanpa kategori" mengosongkan kategori', () => {
    expect(toBulkChanges({ status: 'COMPLETED', categoryId: 'none' })).toEqual({
      status: 'COMPLETED',
      categoryId: null,
    });
  });
});

describe('validateBulkEdit', () => {
  it('meminta status atau kategori bila keduanya tidak diubah', () => {
    expect(validateBulkEdit(NO_BULK_EDIT)).toEqual(['Pilih status atau kategori yang baru.']);
  });

  it.each([
    { status: 'READING', categoryId: '' },
    { status: '', categoryId: 'none' },
  ] as const)('menerima %j', (values) => {
    expect(validateBulkEdit(values)).toEqual([]);
  });
});

describe('datesLostWarning', () => {
  it('menghitung buku yang tanggalnya terhapus oleh status baru', () => {
    expect(datesLostWarning(BOOKS, 'WANT_TO_READ')).toBe(
      'Tanggal baca 2 buku akan dihapus karena tidak berlaku untuk status "Ingin dibaca".',
    );
    expect(datesLostWarning(BOOKS, 'READING')).toBe(
      'Tanggal baca 1 buku akan dihapus karena tidak berlaku untuk status "Sedang dibaca".',
    );
  });

  it('tidak ada tanggal yang terhapus atau status tidak diubah → tidak ada peringatan', () => {
    expect(datesLostWarning(BOOKS, 'COMPLETED')).toBe('');
    expect(datesLostWarning([UNDATED], 'WANT_TO_READ')).toBe('');
    expect(datesLostWarning(BOOKS, '')).toBe('');
  });
});

describe('emptyDatesNote', () => {
  it('menyebut tanggal yang tetap kosong karena tidak diisi otomatis', () => {
    expect(emptyDatesNote(BOOKS, 'COMPLETED')).toBe(
      'Tanggal selesai 2 buku tetap kosong. Isi di halaman bukunya bila perlu.',
    );
    expect(emptyDatesNote(BOOKS, 'READING')).toBe(
      'Tanggal mulai 1 buku tetap kosong. Isi di halaman bukunya bila perlu.',
    );
  });

  it('semua tanggal sudah terisi, tidak berlaku, atau status tidak diubah → tidak ada catatan', () => {
    expect(emptyDatesNote([FINISHED], 'COMPLETED')).toBe('');
    expect(emptyDatesNote(BOOKS, 'WANT_TO_READ')).toBe('');
    expect(emptyDatesNote(BOOKS, '')).toBe('');
  });
});

describe('deleteQuestion', () => {
  it('menyebut jumlah buku, akibatnya, dan cara menyimpan salinannya', () => {
    expect(deleteQuestion(250)).toBe(
      'Hapus 250 buku yang dipilih? Tindakan ini tidak bisa dibatalkan. Ekspor CSV lebih dulu bila ingin menyimpan salinannya.',
    );
  });
});

describe('bulkSummary', () => {
  it('menyebut jumlah buku yang diubah atau dihapus', () => {
    expect(bulkSummary('diubah', 5, 5)).toBe('5 buku diubah.');
    expect(bulkSummary('dihapus', 5, 5)).toBe('5 buku dihapus.');
  });

  it('menyebut buku yang sudah dihapus di tempat lain', () => {
    expect(bulkSummary('dihapus', 5, 3)).toBe('3 buku dihapus. 2 buku sudah tidak ada.');
  });
});
