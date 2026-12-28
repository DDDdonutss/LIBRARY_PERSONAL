export const BOOKS_PER_PAGE_OPTIONS = [10, 25, 50, 100] as const;

export type BooksPerPage = (typeof BOOKS_PER_PAGE_OPTIONS)[number];

const STORAGE_KEY = 'booksPerPage';
const DEFAULT_BOOKS_PER_PAGE: BooksPerPage = 10;

export function readBooksPerPage(): BooksPerPage {
  try {
    return parseBooksPerPage(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_BOOKS_PER_PAGE;
  }
}

export function saveBooksPerPage(count: BooksPerPage): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(count));
  } catch {
    return;
  }
}

function parseBooksPerPage(value: string | null): BooksPerPage {
  return BOOKS_PER_PAGE_OPTIONS.find((count) => String(count) === value) ?? DEFAULT_BOOKS_PER_PAGE;
}
