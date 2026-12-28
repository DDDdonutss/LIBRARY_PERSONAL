import type { Book, BookList } from './types';

export const MAX_SELECTED_BOOKS = 5000;

export type BookSelection = ReadonlyMap<string, Book>;

export type SelectionChange = (selection: BookSelection) => BookSelection;

export const EMPTY_SELECTION: BookSelection = new Map();

export function selectBooks(books: Book[]): BookSelection {
  return new Map(books.map((book) => [book.id, book]));
}

export function toggleBook(selection: BookSelection, book: Book): BookSelection {
  const toggled = new Map(selection);
  if (!toggled.delete(book.id)) toggled.set(book.id, book);
  return toggled;
}

export function togglePage(selection: BookSelection, page: Book[]): BookSelection {
  return isPageSelected(selection, page)
    ? EMPTY_SELECTION
    : new Map([...selection, ...selectBooks(page)]);
}

export function isPageSelected(selection: BookSelection, page: Book[]): boolean {
  return page.every((book) => selection.has(book.id));
}

export function canSelectMore(selection: BookSelection, list: BookList): boolean {
  return selection.size < list.meta.total && isPageSelected(selection, list.data);
}

export function refreshSelected(selection: BookSelection, updated: Book): BookSelection {
  return selection.has(updated.id) ? new Map(selection).set(updated.id, updated) : selection;
}
