import { afterEach, describe, expect, it, vi } from 'vitest';
import { readBooksPerPage, saveBooksPerPage } from './booksPerPage';

function stubStorage(stored: string | null = null) {
  const storage = new Map<string, string>(stored === null ? [] : [['booksPerPage', stored]]);
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  });
  return storage;
}

function stubBlockedStorage() {
  const blocked = () => {
    throw new Error('blocked');
  };
  vi.stubGlobal('window', { localStorage: { getItem: blocked, setItem: blocked } });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('readBooksPerPage', () => {
  it.each([10, 25, 50, 100])('membaca pilihan %i yang tersimpan', (count) => {
    stubStorage(String(count));

    expect(readBooksPerPage()).toBe(count);
  });

  it.each([null, '', '0', '7', '1000', '25 buku'])(
    'nilai di luar pilihan (%o) berarti 10',
    (stored) => {
      stubStorage(stored);

      expect(readBooksPerPage()).toBe(10);
    },
  );

  it('localStorage yang tidak bisa dibaca berarti 10', () => {
    stubBlockedStorage();

    expect(readBooksPerPage()).toBe(10);
  });
});

describe('saveBooksPerPage', () => {
  it('pilihan yang disimpan terbaca kembali', () => {
    stubStorage();

    saveBooksPerPage(50);

    expect(readBooksPerPage()).toBe(50);
  });

  it('localStorage yang tidak bisa ditulis tidak menggagalkan pilihan', () => {
    stubBlockedStorage();

    expect(() => saveBooksPerPage(50)).not.toThrow();
  });
});
