import { formatDate } from './format';
import { DATE_LABELS, STATUS_LABELS } from './labels';
import type { Book, BookStatus, IsoDate } from './types';

export const EARLIEST_READING_DATE: IsoDate = '1900-01-01';

export type ReadingDateField = 'startedOn' | 'finishedOn';
export type ReadingDates = Record<ReadingDateField, IsoDate | ''>;

export const READING_DATE_FIELDS: readonly ReadingDateField[] = ['startedOn', 'finishedOn'];

export const DATE_FIELDS_BY_STATUS: Record<BookStatus, readonly ReadingDateField[]> = {
  WANT_TO_READ: [],
  READING: ['startedOn'],
  COMPLETED: READING_DATE_FIELDS,
};

export function datesOnStatusChange(
  saved: ReadingDates,
  status: BookStatus,
  today: IsoDate,
): ReadingDates {
  return {
    startedOn: saved.startedOn || (status === 'READING' ? today : ''),
    finishedOn: saved.finishedOn || (status === 'COMPLETED' ? today : ''),
  };
}

export function lostDates(
  book: Pick<Book, ReadingDateField>,
  status: BookStatus,
): [ReadingDateField, IsoDate][] {
  return READING_DATE_FIELDS.flatMap((field): [ReadingDateField, IsoDate][] => {
    const date = book[field];
    return date && !DATE_FIELDS_BY_STATUS[status].includes(field) ? [[field, date]] : [];
  });
}

export function dateLossWarning(
  book: Pick<Book, 'title' | ReadingDateField>,
  status: BookStatus,
): string | null {
  const dates = lostDates(book, status).map(
    ([field, date]) => `${DATE_LABELS[field].toLowerCase()} (${formatDate(date)})`,
  );
  if (dates.length === 0) return null;

  return `Mengubah status "${book.title}" menjadi "${STATUS_LABELS[status]}" akan menghapus ${dates.join(' dan ')}. Lanjutkan?`;
}

export function readingDateSummary({ startedOn, finishedOn }: Pick<Book, ReadingDateField>): string {
  if (finishedOn) return `Selesai ${formatDate(finishedOn)}`;
  if (startedOn) return `Mulai ${formatDate(startedOn)}`;
  return '';
}
