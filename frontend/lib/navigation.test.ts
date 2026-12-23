import { describe, expect, it } from 'vitest';
import {
  loginHref,
  parseLoginReason,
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
  it.each(['/books', '/books/abc?tab=1', '/books?page=2#daftar', '/dashboard'])(
    'menerima alamat di aplikasi ini: %s',
    (path) => {
      expect(safeNextPath(path)).toBe(path);
    },
  );

  it.each([null, '', 'books', 'https://evil.test', '//evil.test', '//', '/\\evil.test', 'javascript:alert(1)'])(
    'menolak %s agar tidak bisa dialihkan ke situs lain',
    (value) => {
      expect(safeNextPath(value)).toBeNull();
    },
  );

  it.each(['/\t/evil.test', '/\n/evil.test', '/\r/evil.test', '/\t\\evil.test'])(
    'menolak %j karena browser membuang tab dan baris baru sebelum membaca alamat',
    (value) => {
      expect(safeNextPath(value)).toBeNull();
    },
  );

  it.each(['/.//evil.test', '/%2e//evil.test', '/books/..//evil.test'])(
    'menolak %j karena setelah dirapikan browser alamatnya diawali //',
    (value) => {
      expect(safeNextPath(value)).toBeNull();
    },
  );

  it('mengembalikan alamat seperti yang dibaca browser, bukan teks aslinya', () => {
    expect(safeNextPath('/books\t?page=2')).toBe('/books?page=2');
  });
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

describe('parseLoginReason', () => {
  it.each(['expired', 'password-changed', 'account-deleted'])('mengenali %s', (reason) => {
    expect(parseLoginReason(reason)).toBe(reason);
  });

  it.each([null, '', 'constructor', 'EXPIRED', '<b>halo</b>'])('mengabaikan %j', (value) => {
    expect(parseLoginReason(value)).toBeNull();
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
