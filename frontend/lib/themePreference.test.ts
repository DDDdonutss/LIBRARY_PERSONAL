import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, getThemePreference, saveThemePreference } from './themePreference';

function stubBrowser({ stored = null, systemPrefersDark = false } = {} as {
  stored?: string | null;
  systemPrefersDark?: boolean;
}) {
  const storage = new Map<string, string>(stored === null ? [] : [['theme', stored]]);
  const attributes = new Map<string, string>();
  const dispatchEvent = vi.fn();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
    matchMedia: (query: string) => ({
      matches: query === '(prefers-color-scheme: dark)' && systemPrefersDark,
    }),
    dispatchEvent,
  });
  vi.stubGlobal('document', {
    documentElement: { setAttribute: (name: string, value: string) => attributes.set(name, value) },
  });
  return { storage, attributes, dispatchEvent };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getThemePreference', () => {
  it('membaca pilihan yang tersimpan', () => {
    stubBrowser({ stored: 'dark' });

    expect(getThemePreference()).toBe('dark');
  });

  it('tanpa pilihan tersimpan berarti ikuti sistem', () => {
    stubBrowser();

    expect(getThemePreference()).toBe('system');
  });

  it('localStorage yang tidak bisa dibaca berarti ikuti sistem', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => {
          throw new Error('blocked');
        },
      },
    });

    expect(getThemePreference()).toBe('system');
  });
});

describe('saveThemePreference', () => {
  it('menyimpan pilihan terang atau gelap dan memberi tahu tab ini', () => {
    const { storage, dispatchEvent } = stubBrowser();

    saveThemePreference('dark');

    expect(storage.get('theme')).toBe('dark');
    expect(dispatchEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'theme-change' }));
  });

  it('ikuti sistem menghapus pilihan yang tersimpan', () => {
    const { storage } = stubBrowser({ stored: 'light' });

    saveThemePreference('system');

    expect(storage.has('theme')).toBe(false);
  });
});

describe('applyTheme', () => {
  it('memasang tema pada <html> sesuai pilihan dan sistem', () => {
    const { attributes } = stubBrowser({ systemPrefersDark: true });

    applyTheme('system');
    expect(attributes.get('data-theme')).toBe('dark');

    applyTheme('light');
    expect(attributes.get('data-theme')).toBe('light');
  });
});
