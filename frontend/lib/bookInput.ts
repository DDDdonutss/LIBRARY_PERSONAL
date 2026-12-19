import type { BookInput } from './api';
import type { Book, BookStatus } from './types';

export const NO_CATEGORY = '';

export interface BookFormValues {
  title: string;
  author: string;
  status: BookStatus;
  categoryId: string;
}

export const EMPTY_BOOK_VALUES: BookFormValues = {
  title: '',
  author: '',
  status: 'WANT_TO_READ',
  categoryId: NO_CATEGORY,
};

export function toBookInput(values: BookFormValues): BookInput {
  return {
    title: values.title.trim(),
    author: values.author.trim(),
    status: values.status,
    categoryId: values.categoryId === NO_CATEGORY ? null : values.categoryId,
  };
}

export function toBookFormValues(book: Book): BookFormValues {
  return {
    title: book.title,
    author: book.author,
    status: book.status,
    categoryId: book.categoryId ?? NO_CATEGORY,
  };
}

export function changedFields(book: Book, input: BookInput): Partial<BookInput> {
  const changes: Partial<BookInput> = {};
  if (input.title !== book.title) changes.title = input.title;
  if (input.author !== book.author) changes.author = input.author;
  if (input.status !== book.status) changes.status = input.status;
  if (input.categoryId !== book.categoryId) changes.categoryId = input.categoryId;
  return changes;
}
