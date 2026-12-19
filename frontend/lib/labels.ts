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

export const BOOK_SORTS: readonly BookSort[] = ['newest', 'title', 'author'];

export const SORT_LABELS: Record<BookSort, string> = {
  newest: 'Terbaru',
  title: 'Judul (A–Z)',
  author: 'Penulis (A–Z)',
};

export const THEME_LABELS: Record<ThemePreference, string> = {
  light: 'Tema terang',
  dark: 'Tema gelap',
  system: 'Ikuti tema sistem',
};
