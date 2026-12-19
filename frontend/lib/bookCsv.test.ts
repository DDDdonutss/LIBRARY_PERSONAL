import { describe, expect, it } from 'vitest';
import { decodeCsvFile, exportFilename, importSummary, validateImportFile } from './bookCsv';

describe('exportFilename', () => {
  it('memakai tanggal lokal dengan dua digit bulan dan hari', () => {
    expect(exportFilename(new Date(2026, 0, 5, 23, 59))).toBe('koleksi-buku-2026-01-05.csv');
  });
});

describe('validateImportFile', () => {
  it('menerima file CSV sampai 1 MB', () => {
    expect(validateImportFile({ name: 'koleksi.csv', size: 1_000_000 })).toEqual([]);
  });

  it('menolak file di atas 1 MB', () => {
    expect(validateImportFile({ name: 'koleksi.csv', size: 1_000_001 })).toEqual([
      'File terlalu besar (maksimal 1 MB).',
    ]);
  });

  it('menolak file yang bukan .csv', () => {
    expect(validateImportFile({ name: 'koleksi.xlsx', size: 10 })).toEqual([
      'Pilih file berformat .csv.',
    ]);
  });

  it('menerima ekstensi .CSV huruf besar', () => {
    expect(validateImportFile({ name: 'KOLEKSI.CSV', size: 10 })).toEqual([]);
  });

  it('menolak file kosong', () => {
    expect(validateImportFile({ name: 'koleksi.csv', size: 0 })).toEqual(['File kosong.']);
  });
});

describe('decodeCsvFile', () => {
  it('membaca UTF-8 dan membuang BOM', () => {
    const bytes = new TextEncoder().encode('\uFEFFJudul,Penulis\r\nCafé,Zoë');

    expect(decodeCsvFile(bytes)).toBe('Judul,Penulis\r\nCafé,Zoë');
  });

  it('membaca CSV lama dari Excel yang tersimpan sebagai Windows-1252', () => {
    const cafeInWindows1252 = new Uint8Array([0x43, 0x61, 0x66, 0xe9]);

    expect(decodeCsvFile(cafeInWindows1252)).toBe('Café');
  });
});

describe('importSummary', () => {
  it.each([
    [{ imported: 3, skipped: 2 }, '3 buku ditambahkan, 2 dilewati karena sudah ada.'],
    [{ imported: 5, skipped: 0 }, '5 buku ditambahkan.'],
    [{ imported: 0, skipped: 4 }, 'Tidak ada buku baru; 4 dilewati karena sudah ada.'],
  ])('%o → %s', (counts, summary) => {
    expect(importSummary({ message: 'Impor selesai', ...counts })).toBe(summary);
  });
});
