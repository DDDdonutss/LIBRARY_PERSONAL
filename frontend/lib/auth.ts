import { useSyncExternalStore } from 'react';
import { loginHref, type LoginDetails } from './navigation';

const TOKEN_KEY = 'accessToken';
const SAME_TAB_TOKEN_CHANGE_EVENT = 'auth-token-change';

type SignedOut = null;
type NotReadYet = undefined;

export function getToken(): string | SignedOut {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event(SAME_TAB_TOKEN_CHANGE_EVENT));
}

export function clearToken(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(SAME_TAB_TOKEN_CHANGE_EVENT));
}

export function endSession(details: LoginDetails): void {
  clearToken();
  window.location.replace(loginHref(details));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener(SAME_TAB_TOKEN_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SAME_TAB_TOKEN_CHANGE_EVENT, onChange);
  };
}

function readNothingDuringServerRender(): NotReadYet {
  return undefined;
}

export function useToken(): string | SignedOut | NotReadYet {
  return useSyncExternalStore(subscribe, getToken, readNothingDuringServerRender);
}
