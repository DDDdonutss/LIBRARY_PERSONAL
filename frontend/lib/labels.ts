import type { ReadingDateField } from './readingDates';
import type { ThemePreference } from './theme';
import type { BookSort, BookStatus } from './types';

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

export const NO_CATEGORY_LABEL = 'Tanpa kategori';

export const DATE_LABELS: Record<ReadingDateField, string> = {
  startedOn: 'Tanggal mulai',
  finishedOn: 'Tanggal selesai',
};

export const BOOK_SORTS: readonly BookSort[] = ['newest', 'title', 'author', 'finished', 'rating'];

export const SORT_LABELS: Record<BookSort, string> = {
  newest: 'Terbaru',
  title: 'Judul (A–Z)',
  author: 'Penulis (A–Z)',
  finished: 'Terakhir selesai',
  rating: 'Rating tertinggi',
};

export const THEME_LABELS: Record<ThemePreference, string> = {
  light: 'Tema terang',
  dark: 'Tema gelap',
  system: 'Ikuti tema sistem',
};
