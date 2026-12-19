import type { ImportResult } from './types';

export const CSV_FILE_TYPES = '.csv,text/csv';
const CSV_EXTENSION = '.csv';
const MAX_IMPORT_FILE_BYTES = 1_000_000;
const LEGACY_EXCEL_ENCODING = 'windows-1252';

interface FileFacts {
  name: string;
  size: number;
}

export function exportFilename(date: Date): string {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
  return `koleksi-buku-${day}.csv`;
}

export function validateImportFile({ name, size }: FileFacts): string[] {
  if (!name.toLowerCase().endsWith(CSV_EXTENSION)) return ['Pilih file berformat .csv.'];
  if (size === 0) return ['File kosong.'];
  if (size > MAX_IMPORT_FILE_BYTES) return ['File terlalu besar (maksimal 1 MB).'];
  return [];
}

export function decodeCsvFile(bytes: BufferSource): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder(LEGACY_EXCEL_ENCODING).decode(bytes);
  }
}

export function importSummary({ imported, skipped }: ImportResult): string {
  if (imported === 0) return `Tidak ada buku baru; ${skipped} dilewati karena sudah ada.`;
  if (skipped === 0) return `${imported} buku ditambahkan.`;
  return `${imported} buku ditambahkan, ${skipped} dilewati karena sudah ada.`;
}
