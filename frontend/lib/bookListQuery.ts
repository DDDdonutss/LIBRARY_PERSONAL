import { BOOK_SORTS, BOOK_STATUSES } from './labels';
import type { BookSort, BookStatus } from './types';
import { withQuery } from './url';

export const BOOK_LIST_PATH = '/books';
export const FIRST_PAGE = 1;
export const MAX_PAGE = 90071992547409;
export const DEFAULT_SORT: BookSort = 'newest';
const MAX_SEARCH_LENGTH = 200;

const WHOLE_NUMBER_PATTERN = /^\d+$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface BookListQuery {
  page: number;
  search: string;
  status: BookStatus | '';
  categoryId: string;
  sort: BookSort;
}

interface ReadableSearchParams {
  get(name: string): string | null;
}

export function parseBookListQuery(params: ReadableSearchParams): BookListQuery {
  return {
    page: parsePage(params.get('page')),
    search: parseSearch(params.get('search')),
    status: parseStatus(params.get('status')),
    categoryId: parseCategoryId(params.get('categoryId')),
    sort: parseSort(params.get('sort')),
  };
}

export function hasActiveFilters(query: BookListQuery): boolean {
  return query.search !== '' || query.status !== '' || query.categoryId !== '';
}

export function withoutFilters(query: BookListQuery): BookListQuery {
  return { page: FIRST_PAGE, search: '', status: '', categoryId: '', sort: query.sort };
}

export function bookListSearchParams(query: BookListQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.categoryId) params.set('categoryId', query.categoryId);
  if (query.sort !== DEFAULT_SORT) params.set('sort', query.sort);
  if (query.page > FIRST_PAGE) params.set('page', String(query.page));
  return params;
}

export function bookListHref(query: BookListQuery): string {
  return withQuery(BOOK_LIST_PATH, bookListSearchParams(query));
}

function parsePage(value: string | null): number {
  if (!value || !WHOLE_NUMBER_PATTERN.test(value)) return FIRST_PAGE;
  const page = Number(value);
  return page >= FIRST_PAGE && page <= MAX_PAGE ? page : FIRST_PAGE;
}

function parseSearch(value: string | null): string {
  return (value ?? '').trim().slice(0, MAX_SEARCH_LENGTH).trim();
}

function parseStatus(value: string | null): BookStatus | '' {
  return BOOK_STATUSES.find((status) => status === value) ?? '';
}

function parseCategoryId(value: string | null): string {
  return value && UUID_PATTERN.test(value) ? value : '';
}

function parseSort(value: string | null): BookSort {
  return BOOK_SORTS.find((sort) => sort === value) ?? DEFAULT_SORT;
}
