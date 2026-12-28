import { endSession, getToken } from './auth';
import { bookListSearchParams, FIRST_PAGE, type BookListQuery } from './bookListQuery';
import { currentPathWithQuery } from './navigation';
import type {
  ApiErrorBody,
  AuthResponse,
  Book,
  BookList,
  BookStats,
  BookStatus,
  BulkDeleteResult,
  BulkUpdateResult,
  Category,
  DeleteBookResponse,
  ImportResult,
  IsoDate,
  MessageResponse,
  User,
} from './types';
import { withQuery } from './url';

const REQUEST_TIMEOUT_MS = 15_000;
const LOGIN_ENDPOINT = '/auth/login';
const MAX_BOOKS_PER_PAGE = 100;

const HttpStatus = {
  BadRequest: 400,
  Unauthorized: 401,
  NotFound: 404,
  PayloadTooLarge: 413,
  TooManyRequests: 429,
  InternalServerError: 500,
} as const;

export const NETWORK_ERROR_STATUS = 0;
export const NETWORK_ERROR_MESSAGE = 'Tidak dapat terhubung ke server';
export const TIMEOUT_MESSAGE = 'Server tidak merespons. Coba lagi.';
export const GENERIC_ERROR_MESSAGE = 'Terjadi kesalahan, coba lagi';
const PAYLOAD_TOO_LARGE_MESSAGE = 'Data terlalu besar untuk dikirim.';
const MISSING_API_URL_MESSAGE =
  'NEXT_PUBLIC_API_URL belum diisi. Salin .env.example menjadi .env.local, lalu jalankan ulang npm run dev.';

export class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages.join(' '));
    this.name = 'ApiError';
    this.status = status;
    this.messages = messages;
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: Method;
  body?: unknown;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await request(path, options);
  return (await readJson(response)) as T;
}

async function apiDownload(path: string): Promise<Blob> {
  const response = await request(path);
  return response.blob();
}

async function request(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<Response> {
  const response = await send(`${apiBaseUrl()}${path}`, {
    method,
    headers: requestHeaders(body),
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    if (response.status === HttpStatus.Unauthorized && path !== LOGIN_ENDPOINT) {
      endSession({ next: currentPathWithQuery(), reason: 'expired' });
    }
    throw new ApiError(response.status, errorMessagesFrom(response, await readJson(response)));
  }

  return response;
}

function readJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

export function errorMessages(error: unknown): string[] {
  return error instanceof ApiError ? error.messages : [GENERIC_ERROR_MESSAGE];
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === HttpStatus.Unauthorized;
}

export function isBookNotFound(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === HttpStatus.NotFound || error.status === HttpStatus.BadRequest)
  );
}

function apiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new ApiError(NETWORK_ERROR_STATUS, [MISSING_API_URL_MESSAGE]);
  }
  return url.replace(/\/+$/, '');
}

function requestHeaders(body: unknown): Record<string, string> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function send(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    const message = controller.signal.aborted ? TIMEOUT_MESSAGE : NETWORK_ERROR_MESSAGE;
    throw new ApiError(NETWORK_ERROR_STATUS, [message]);
  } finally {
    clearTimeout(timeout);
  }
}

function errorMessagesFrom(response: Response, data: unknown): string[] {
  if (response.status >= HttpStatus.InternalServerError) return [GENERIC_ERROR_MESSAGE];
  if (response.status === HttpStatus.PayloadTooLarge) return [PAYLOAD_TOO_LARGE_MESSAGE];

  const retryAfter = retryAfterSeconds(response);
  if (response.status === HttpStatus.TooManyRequests && retryAfter) {
    return [`Terlalu banyak percobaan. Coba lagi dalam ${retryAfter} detik.`];
  }

  return messagesFromBody(data);
}

function retryAfterSeconds(response: Response): number | null {
  const seconds = Number(response.headers.get('Retry-After'));
  return Number.isInteger(seconds) && seconds > 0 ? seconds : null;
}

function messagesFromBody(data: unknown): string[] {
  const message = (data as Partial<ApiErrorBody> | null)?.message;
  if (typeof message === 'string' && message) return [message];
  if (Array.isArray(message)) {
    const texts = message.filter((text): text is string => typeof text === 'string');
    if (texts.length > 0) return texts;
  }
  return [GENERIC_ERROR_MESSAGE];
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PasswordChangeInput {
  currentPassword: string;
  newPassword: string;
}

export function register(input: RegisterInput) {
  return apiFetch<AuthResponse>('/auth/register', { method: 'POST', body: input });
}

export function login(input: LoginInput) {
  return apiFetch<AuthResponse>(LOGIN_ENDPOINT, { method: 'POST', body: input });
}

export function getMe() {
  return apiFetch<User>('/auth/me');
}

export function updateProfile(input: Pick<RegisterInput, 'name'>) {
  return apiFetch<User>('/auth/me', { method: 'PATCH', body: input });
}

export function changePassword(input: PasswordChangeInput) {
  return apiFetch<MessageResponse>('/auth/change-password', { method: 'POST', body: input });
}

export function deleteAccount(input: Pick<PasswordChangeInput, 'currentPassword'>) {
  return apiFetch<MessageResponse>('/auth/delete-account', { method: 'POST', body: input });
}

export function getCategories() {
  return apiFetch<Category[]>('/categories');
}

export interface BookInput {
  title: string;
  author: string;
  status: BookStatus;
  startedOn: IsoDate | null;
  finishedOn: IsoDate | null;
  rating: number | null;
  notes: string | null;
  publishedYear: number | null;
  pageCount: number | null;
  isbn: string | null;
  categoryId: string | null;
}

export type BulkChanges = Partial<Pick<BookInput, 'status' | 'categoryId'>>;

export function getBooks(query: BookListQuery, limit?: number) {
  const params = bookListSearchParams(query);
  if (limit) params.set('limit', String(limit));
  return apiFetch<BookList>(withQuery('/books', params));
}

export async function getAllBooks(query: BookListQuery): Promise<Book[]> {
  const firstPage = await getBooks({ ...query, page: FIRST_PAGE }, MAX_BOOKS_PER_PAGE);
  const books = [...firstPage.data];
  for (let page = FIRST_PAGE + 1; page <= firstPage.meta.totalPages; page++) {
    const { data } = await getBooks({ ...query, page }, MAX_BOOKS_PER_PAGE);
    books.push(...data);
  }
  return books;
}

export async function findSameBooks({
  title,
  author,
}: Pick<BookInput, 'title' | 'author'>): Promise<Book[]> {
  const params = new URLSearchParams({ title, author });
  const { data } = await apiFetch<BookList>(withQuery('/books', params));
  return data;
}

export function getBook(id: string) {
  return apiFetch<Book>(`/books/${encodeURIComponent(id)}`);
}

export function createBook(input: BookInput) {
  return apiFetch<Book>('/books', { method: 'POST', body: input });
}

export function updateBook(id: string, changes: Partial<BookInput>) {
  return apiFetch<Book>(`/books/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: changes,
  });
}

export function deleteBook(id: string) {
  return apiFetch<DeleteBookResponse>(`/books/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function updateBooks(ids: string[], changes: BulkChanges) {
  return apiFetch<BulkUpdateResult>('/books/bulk-update', {
    method: 'POST',
    body: { ids, ...changes },
  });
}

export function deleteBooks(ids: string[]) {
  return apiFetch<BulkDeleteResult>('/books/bulk-delete', { method: 'POST', body: { ids } });
}

export function getStats() {
  return apiFetch<BookStats>('/books/stats');
}

export function exportBooksCsv() {
  return apiDownload('/books/export');
}

export function importBooksCsv(csv: string) {
  return apiFetch<ImportResult>('/books/import', { method: 'POST', body: { csv } });
}
