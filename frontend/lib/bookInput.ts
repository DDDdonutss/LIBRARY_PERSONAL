import type { BookInput } from './api';
import {
  DATE_FIELDS_BY_STATUS,
  datesOnStatusChange,
  type ReadingDateField,
  type ReadingDates,
} from './readingDates';
import type { Book, BookStatus, IsoDate } from './types';

export const NO_CATEGORY = '';

export interface BookFormValues extends ReadingDates {
  title: string;
  author: string;
  status: BookStatus;
  categoryId: string;
}

export const EMPTY_BOOK_VALUES: BookFormValues = {
  title: '',
  author: '',
  status: 'WANT_TO_READ',
  startedOn: '',
  finishedOn: '',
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
  const changes: Partial<BookInput> = {};
  if (input.title !== book.title) changes.title = input.title;
  if (input.author !== book.author) changes.author = input.author;
  if (input.status !== book.status) changes.status = input.status;
  if (input.startedOn !== book.startedOn) changes.startedOn = input.startedOn;
  if (input.finishedOn !== book.finishedOn) changes.finishedOn = input.finishedOn;
  if (input.categoryId !== book.categoryId) changes.categoryId = input.categoryId;
  return changes;
}
