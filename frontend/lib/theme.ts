export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';
export const THEME_ATTRIBUTE = 'data-theme';
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const FOLLOW_SYSTEM: ThemePreference = 'system';

export function parseThemePreference(value: string | null): ThemePreference {
  return THEME_PREFERENCES.find((preference) => preference === value) ?? FOLLOW_SYSTEM;
}

export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): Theme {
  if (preference === 'system') return systemPrefersDark ? 'dark' : 'light';
  return preference;
}

export const THEME_SCRIPT = `(function () {
  var stored = null;
  try {
    stored = window.localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
  } catch (error) {}
  var dark =
    stored === "dark" ||
    (stored !== "light" && window.matchMedia(${JSON.stringify(DARK_SCHEME_QUERY)}).matches);
  document.documentElement.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)}, dark ? "dark" : "light");
})();`;
