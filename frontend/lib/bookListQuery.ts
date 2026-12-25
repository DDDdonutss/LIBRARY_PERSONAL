import { yearOf } from './date';
import { BOOK_SORTS, BOOK_STATUSES } from './labels';
import { EARLIEST_READING_DATE } from './readingDates';
import type { Book, BookSort, BookStatus, IsoDate } from './types';
import { withQuery } from './url';

export const BOOK_LIST_PATH = '/books';
const BOOK_REPORT_PATH = '/books/print';
export const FIRST_PAGE = 1;
export const MAX_PAGE = 90071992547409;
export const DEFAULT_SORT: BookSort = 'newest';
export const WITHOUT_CATEGORY = 'none';
const MAX_SEARCH_LENGTH = 200;

const WHOLE_NUMBER_PATTERN = /^\d+$/;
const YEAR_PATTERN = /^\d{4}$/;
const EARLIEST_FINISHED_YEAR = yearOf(EARLIEST_READING_DATE);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface BookListQuery {
  page: number;
  search: string;
  status: BookStatus | '';
  categoryId: string;
  finishedYear: string;
  sort: BookSort;
}

export const WHOLE_COLLECTION: BookListQuery = {
  page: FIRST_PAGE,
  search: '',
  status: '',
  categoryId: '',
  finishedYear: '',
  sort: DEFAULT_SORT,
};

interface ReadableSearchParams {
  get(name: string): string | null;
}

export function parseBookListQuery(params: ReadableSearchParams): BookListQuery {
  return {
    page: parsePage(params.get('page')),
    search: parseSearch(params.get('search')),
    status: parseStatus(params.get('status')),
    categoryId: parseCategoryId(params.get('categoryId')),
    finishedYear: parseFinishedYear(params.get('finishedYear')),
    sort: parseSort(params.get('sort')),
  };
}

export function hasActiveFilters(query: BookListQuery): boolean {
  return [query.search, query.status, query.categoryId, query.finishedYear].some(
    (filter) => filter !== '',
  );
}

export function withoutFilters(query: BookListQuery): BookListQuery {
  return { ...WHOLE_COLLECTION, sort: query.sort };
}

export function bookListSearchParams(query: BookListQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.categoryId) params.set('categoryId', query.categoryId);
  if (query.finishedYear) params.set('finishedYear', query.finishedYear);
  if (query.sort !== DEFAULT_SORT) params.set('sort', query.sort);
  if (query.page > FIRST_PAGE) params.set('page', String(query.page));
  return params;
}

export function bookListHref(query: BookListQuery): string {
  return withQuery(BOOK_LIST_PATH, bookListSearchParams(query));
}

export function bookReportHref(query: BookListQuery): string {
  return withQuery(BOOK_REPORT_PATH, bookListSearchParams({ ...query, page: FIRST_PAGE }));
}

export function finishedYearOptions(
  recordedYears: number[],
  selectedYear: string,
  today: IsoDate,
): string[] {
  const years = new Set([...recordedYears.map(String), selectedYear, yearOf(today)]);
  return [...years].filter((year) => year !== '').sort().reverse();
}

export function isListStale(
  query: BookListQuery,
  before: Pick<Book, 'finishedOn'>,
  after: Pick<Book, 'status' | 'finishedOn'>,
): boolean {
  const leavesStatus = query.status !== '' && after.status !== query.status;
  const leavesYear =
    query.finishedYear !== '' && yearOf(after.finishedOn ?? '') !== query.finishedYear;
  const moves = query.sort === 'finished' && after.finishedOn !== before.finishedOn;
  return leavesStatus || leavesYear || moves;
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
  if (value === WITHOUT_CATEGORY) return value;
  return value && UUID_PATTERN.test(value) ? value : '';
}

function parseFinishedYear(value: string | null): string {
  return value && YEAR_PATTERN.test(value) && value >= EARLIEST_FINISHED_YEAR ? value : '';
}

function parseSort(value: string | null): BookSort {
  return BOOK_SORTS.find((sort) => sort === value) ?? DEFAULT_SORT;
}
