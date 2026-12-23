import { useSyncExternalStore } from 'react';
import { BOOK_LIST_PATH } from './bookListQuery';
import { withQuery } from './url';

const LOGIN_PATH = '/login';
const BOOK_LIST_HREF_KEY = 'bookListHref';
const PLACEHOLDER_ORIGIN = 'http://app.invalid';

const LOGIN_REASONS = ['expired', 'password-changed', 'account-deleted'] as const;

export type LoginReason = (typeof LOGIN_REASONS)[number];

export interface LoginDetails {
  next?: string;
  reason?: LoginReason;
}

export function safeNextPath(value: string | null | undefined): string | null {
  if (!value?.startsWith('/') || !URL.canParse(value, PLACEHOLDER_ORIGIN)) return null;

  const { origin, pathname, search, hash } = new URL(value, PLACEHOLDER_ORIGIN);
  const isPathInThisApp = origin === PLACEHOLDER_ORIGIN && !pathname.startsWith('//');
  return isPathInThisApp ? `${pathname}${search}${hash}` : null;
}

export function loginHref({ next, reason }: LoginDetails = {}): string {
  const params = new URLSearchParams();
  const safeNext = safeNextPath(next);
  if (safeNext) params.set('next', safeNext);
  if (reason) params.set('reason', reason);
  return withQuery(LOGIN_PATH, params);
}

export function parseLoginReason(value: string | null): LoginReason | null {
  return LOGIN_REASONS.find((reason) => reason === value) ?? null;
}

export function currentPathWithQuery(): string {
  return `${window.location.pathname}${window.location.search}`;
}

export function rememberBookListHref(
  href: string,
  storage: Pick<Storage, 'setItem'> = window.sessionStorage,
): void {
  try {
    storage.setItem(BOOK_LIST_HREF_KEY, href);
  } catch {
    return;
  }
}

export function rememberedBookListHref(storage: Pick<Storage, 'getItem'>): string {
  const stored = safeNextPath(storage.getItem(BOOK_LIST_HREF_KEY));
  const isBookListHref =
    stored === BOOK_LIST_PATH || !!stored?.startsWith(`${BOOK_LIST_PATH}?`);
  return isBookListHref && stored ? stored : BOOK_LIST_PATH;
}

export function useRememberedBookListHref(): string {
  return useSyncExternalStore(
    subscribeToNothing,
    readRememberedBookListHref,
    () => BOOK_LIST_PATH,
  );
}

function readRememberedBookListHref(): string {
  try {
    return rememberedBookListHref(window.sessionStorage);
  } catch {
    return BOOK_LIST_PATH;
  }
}

function subscribeToNothing(): () => void {
  return () => undefined;
}
