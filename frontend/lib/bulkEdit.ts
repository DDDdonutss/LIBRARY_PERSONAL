import type { BulkChanges } from './api';
import { WITHOUT_CATEGORY } from './bookListQuery';
import { DATE_LABELS, STATUS_LABELS } from './labels';
import { lostDates, type ReadingDateField } from './readingDates';
import type { Book, BookStatus } from './types';

export interface BulkEditValues {
  status: BookStatus | '';
  categoryId: string;
}

export const NO_BULK_EDIT: BulkEditValues = { status: '', categoryId: '' };

const DATE_OF_STATUS: Partial<Record<BookStatus, ReadingDateField>> = {
  READING: 'startedOn',
  COMPLETED: 'finishedOn',
};

type DatedBook = Pick<Book, ReadingDateField>;

export function toBulkChanges({ status, categoryId }: BulkEditValues): BulkChanges {
  return {
    ...(status && { status }),
    ...(categoryId && { categoryId: categoryId === WITHOUT_CATEGORY ? null : categoryId }),
  };
}

export function validateBulkEdit({ status, categoryId }: BulkEditValues): string[] {
  return status || categoryId ? [] : ['Pilih status atau kategori yang baru.'];
}

export function datesLostWarning(books: DatedBook[], status: BookStatus | ''): string {
  if (!status) return '';
  const count = books.filter((book) => lostDates(book, status).length > 0).length;
  if (count === 0) return '';
  return `Tanggal baca ${count} buku akan dihapus karena tidak berlaku untuk status "${STATUS_LABELS[status]}".`;
}

export function emptyDatesNote(books: DatedBook[], status: BookStatus | ''): string {
  const field = status && DATE_OF_STATUS[status];
  if (!field) return '';
  const count = books.filter((book) => !book[field]).length;
  if (count === 0) return '';
  return `${DATE_LABELS[field]} ${count} buku tetap kosong. Isi di halaman bukunya bila perlu.`;
}

export function deleteQuestion(count: number): string {
  return `Hapus ${count} buku yang dipilih? Tindakan ini tidak bisa dibatalkan. Ekspor CSV lebih dulu bila ingin menyimpan salinannya.`;
}

export function bulkSummary(
  outcome: 'diubah' | 'dihapus',
  selected: number,
  affected: number,
): string {
  const missing = selected - affected;
  const summary = `${affected} buku ${outcome}.`;
  return missing === 0 ? summary : `${summary} ${missing} buku sudah tidak ada.`;
}
