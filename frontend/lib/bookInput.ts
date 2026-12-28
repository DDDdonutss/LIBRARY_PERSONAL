import type { BookInput } from './api';
import { normalizeIsbn } from './isbn';
import {
  DATE_FIELDS_BY_STATUS,
  datesOnStatusChange,
  type ReadingDateField,
  type ReadingDates,
} from './readingDates';
import type { Book, BookStatus, IsoDate } from './types';

export const NO_CATEGORY = '';

const WHOLE_NUMBER_PATTERN = /^\d+$/;

export interface BookFormValues extends ReadingDates {
  title: string;
  author: string;
  status: BookStatus;
  rating: number | null;
  notes: string;
  publishedYear: string;
  pageCount: string;
  isbn: string;
  categoryId: string;
}

export const EMPTY_BOOK_VALUES: BookFormValues = {
  title: '',
  author: '',
  status: 'WANT_TO_READ',
  startedOn: '',
  finishedOn: '',
  rating: null,
  notes: '',
  publishedYear: '',
  pageCount: '',
  isbn: '',
  categoryId: NO_CATEGORY,
};

export function toBookInput(values: BookFormValues): BookInput {
  const applicableDate = (field: ReadingDateField) =>
    DATE_FIELDS_BY_STATUS[values.status].includes(field) && values[field] ? values[field] : null;

  return {
    title: values.title.trim(),
    author: values.author.trim(),
    status: values.status,
    startedOn: applicableDate('startedOn'),
    finishedOn: applicableDate('finishedOn'),
    rating: values.rating,
    notes: values.notes.trim() || null,
    publishedYear: toWholeNumber(values.publishedYear),
    pageCount: toWholeNumber(values.pageCount),
    isbn: normalizeIsbn(values.isbn) || null,
    categoryId: values.categoryId === NO_CATEGORY ? null : values.categoryId,
  };
}

export function toBookFormValues(book: Book): BookFormValues {
  return {
    title: book.title,
    author: book.author,
    status: book.status,
    startedOn: book.startedOn ?? '',
    finishedOn: book.finishedOn ?? '',
    rating: book.rating,
    notes: book.notes ?? '',
    publishedYear: book.publishedYear?.toString() ?? '',
    pageCount: book.pageCount?.toString() ?? '',
    isbn: book.isbn ?? '',
    categoryId: book.categoryId ?? NO_CATEGORY,
  };
}

export function withEdits(
  saved: BookFormValues,
  edits: Partial<BookFormValues>,
  today: IsoDate,
): BookFormValues {
  const status = edits.status ?? saved.status;
  const dates = status === saved.status ? {} : datesOnStatusChange(saved, status, today);
  return { ...saved, ...dates, ...edits };
}

export function statusChange(book: Book, status: BookStatus, today: IsoDate): Partial<BookInput> {
  return changedFields(book, toBookInput(withEdits(toBookFormValues(book), { status }, today)));
}

export function changedFields(book: Book, input: BookInput): Partial<BookInput> {
  const fields = Object.keys(input) as (keyof BookInput)[];
  return Object.fromEntries(
    fields.filter((field) => input[field] !== book[field]).map((field) => [field, input[field]]),
  );
}

function toWholeNumber(text: string): number | null {
  const digits = text.trim();
  if (digits === '') return null;
  return WHOLE_NUMBER_PATTERN.test(digits) ? Number(digits) : NaN;
}
