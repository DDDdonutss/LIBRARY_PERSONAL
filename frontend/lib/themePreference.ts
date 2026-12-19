import { useSyncExternalStore } from 'react';
import {
  DARK_SCHEME_QUERY,
  parseThemePreference,
  resolveTheme,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from './theme';

const SAME_TAB_THEME_CHANGE_EVENT = 'theme-change';

type NotReadYet = undefined;

export function getThemePreference(): ThemePreference {
  try {
    return parseThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return parseThemePreference(null);
  }
}

export function saveThemePreference(preference: ThemePreference): void {
  if (preference === 'system') {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
  } else {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  }
  window.dispatchEvent(new Event(SAME_TAB_THEME_CHANGE_EVENT));
}

export function applyTheme(preference: ThemePreference): void {
  const systemPrefersDark = window.matchMedia(DARK_SCHEME_QUERY).matches;
  document.documentElement.setAttribute(THEME_ATTRIBUTE, resolveTheme(preference, systemPrefersDark));
}

export function watchSystemTheme(onChange: () => void): () => void {
  const systemScheme = window.matchMedia(DARK_SCHEME_QUERY);
  systemScheme.addEventListener('change', onChange);
  return () => systemScheme.removeEventListener('change', onChange);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener(SAME_TAB_THEME_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SAME_TAB_THEME_CHANGE_EVENT, onChange);
  };
}

function readNothingDuringServerRender(): NotReadYet {
  return undefined;
}

export function useThemePreference(): ThemePreference | NotReadYet {
  return useSyncExternalStore(subscribe, getThemePreference, readNothingDuringServerRender);
}
