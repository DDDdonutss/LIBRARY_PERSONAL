import { WITHOUT_CATEGORY, type BookListQuery } from './bookListQuery';
import { BOOK_STATUSES, NO_CATEGORY_LABEL, STATUS_LABELS } from './labels';
import type { ReadingDateField } from './readingDates';
import type { Book, BookStatus, Category, IsoDate } from './types';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export interface StatusTotal {
  status: BookStatus;
  count: number;
}

export function reportNumber(printedOn: IsoDate): string {
  return `PL-${printedOn.replaceAll('-', '')}`;
}

export function readingDays({
  startedOn,
  finishedOn,
}: Pick<Book, ReadingDateField>): number | null {
  if (!startedOn || !finishedOn) return null;
  return (Date.parse(finishedOn) - Date.parse(startedOn)) / MILLISECONDS_PER_DAY + 1;
}

export function statusTotals(books: Pick<Book, 'status'>[]): StatusTotal[] {
  return [...BOOK_STATUSES]
    .reverse()
    .map((status) => ({
      status,
      count: books.filter((book) => book.status === status).length,
    }))
    .filter(({ count }) => count > 0);
}

export function describeFilters(query: BookListQuery, categories: Category[]): string[] {
  const category = categories.find(({ id }) => id === query.categoryId);
  const lines: string[] = [];
  if (query.finishedYear) lines.push(`Selesai dibaca tahun ${query.finishedYear}`);
  else if (query.status) lines.push(STATUS_LABELS[query.status]);
  if (query.categoryId === WITHOUT_CATEGORY) lines.push(NO_CATEGORY_LABEL);
  else if (category) lines.push(`Kategori ${category.name}`);
  if (query.search) lines.push(`Pencarian "${query.search}"`);
  return lines;
}
