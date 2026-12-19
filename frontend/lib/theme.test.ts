import { describe, expect, it } from 'vitest';
import { parseThemePreference, resolveTheme, THEME_PREFERENCES, THEME_SCRIPT } from './theme';

describe('parseThemePreference', () => {
  it.each(['light', 'dark', 'system'] as const)('menerima %s', (value) => {
    expect(parseThemePreference(value)).toBe(value);
  });

  it.each([null, '', 'DARK', 'biru'])('nilai lain (%o) berarti ikuti sistem', (value) => {
    expect(parseThemePreference(value)).toBe('system');
  });
});

describe('resolveTheme', () => {
  it.each([
    ['light', false, 'light'],
    ['light', true, 'light'],
    ['dark', false, 'dark'],
    ['dark', true, 'dark'],
    ['system', false, 'light'],
    ['system', true, 'dark'],
  ] as const)('pilihan %s dengan sistem gelap = %s → %s', (preference, systemPrefersDark, theme) => {
    expect(resolveTheme(preference, systemPrefersDark)).toBe(theme);
  });
});

describe('THEME_SCRIPT', () => {
  function themeSetByScript(readStoredValue: () => string | null, systemPrefersDark: boolean) {
    const attributes = new Map<string, string>();
    const fakeWindow = {
      localStorage: { getItem: readStoredValue },
      matchMedia: (query: string) => ({
        matches: query === '(prefers-color-scheme: dark)' && systemPrefersDark,
      }),
    };
    const fakeDocument = {
      documentElement: { setAttribute: (name: string, value: string) => attributes.set(name, value) },
    };
    new Function('window', 'document', THEME_SCRIPT)(fakeWindow, fakeDocument);
    return attributes.get('data-theme');
  }

  it.each([
    ['dark', false],
    ['light', true],
    ['system', true],
    ['system', false],
    [null, true],
    [null, false],
    ['biru', true],
  ] as const)('tersimpan %o, sistem gelap = %s: sama dengan resolveTheme', (stored, systemPrefersDark) => {
    const expected = resolveTheme(parseThemePreference(stored), systemPrefersDark);

    expect(themeSetByScript(() => stored, systemPrefersDark)).toBe(expected);
  });

  it('mengikuti sistem bila localStorage tidak bisa dibaca', () => {
    const blocked = () => {
      throw new Error('blocked');
    };

    expect(themeSetByScript(blocked, true)).toBe('dark');
    expect(themeSetByScript(blocked, false)).toBe('light');
  });
});

describe('THEME_PREFERENCES', () => {
  it('urutan pilihan: terang, gelap, ikuti sistem', () => {
    expect(THEME_PREFERENCES).toEqual(['light', 'dark', 'system']);
  });
});
