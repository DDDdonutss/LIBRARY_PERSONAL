import { describe, expect, it } from 'vitest';
import {
  loginHref,
  rememberBookListHref,
  rememberedBookListHref,
  safeNextPath,
} from './navigation';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

describe('safeNextPath', () => {
  it.each(['/books', '/books/abc?tab=1', '/dashboard'])('menerima alamat di aplikasi ini: %s', (path) => {
    expect(safeNextPath(path)).toBe(path);
  });

  it.each([null, '', 'books', 'https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)'])(
    'menolak %s agar tidak bisa dialihkan ke situs lain',
    (value) => {
      expect(safeNextPath(value)).toBeNull();
    },
  );
});

describe('loginHref', () => {
  it('tanpa keterangan → /login', () => {
    expect(loginHref()).toBe('/login');
  });

  it('menyertakan alamat asal dan alasan sesi berakhir', () => {
    expect(loginHref({ next: '/books?page=2', reason: 'expired' })).toBe(
      '/login?next=%2Fbooks%3Fpage%3D2&reason=expired',
    );
  });

  it('alamat asal yang tidak aman tidak ditulis', () => {
    expect(loginHref({ next: '//evil.test' })).toBe('/login');
  });
});

describe('alamat daftar buku terakhir', () => {
  it('belum pernah membuka daftar → /books', () => {
    expect(rememberedBookListHref(memoryStorage())).toBe('/books');
  });

  it('mengingat daftar terakhir beserta filter dan halamannya', () => {
    const storage = memoryStorage();

    rememberBookListHref('/books?status=READING&page=2', storage);

    expect(rememberedBookListHref(storage)).toBe('/books?status=READING&page=2');
  });

  it('nilai yang bukan alamat daftar buku diabaikan', () => {
    const storage = memoryStorage();
    storage.setItem('bookListHref', 'https://evil.test/books');

    expect(rememberedBookListHref(storage)).toBe('/books');
  });
});
