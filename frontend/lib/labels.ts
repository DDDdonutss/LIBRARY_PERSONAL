import type { BookStatus } from './types';

export const BOOK_STATUSES: readonly BookStatus[] = [
  'WANT_TO_READ',
  'READING',
  'COMPLETED',
];

export const STATUS_LABELS: Record<BookStatus, string> = {
  WANT_TO_READ: 'Ingin dibaca',
  READING: 'Sedang dibaca',
  COMPLETED: 'Selesai dibaca',
};
