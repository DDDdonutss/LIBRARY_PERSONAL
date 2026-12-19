import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiFetch, getBooks } from './api';

const API_URL = 'http://api.test/api/v1';

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function stubSignedInBrowser(currentPath = '/books') {
  const url = new URL(`http://localhost:3000${currentPath}`);
  const storage = new Map([['accessToken', 'token-1']]);
  const replace = vi.fn();
  vi.stubGlobal('window', {
    location: { pathname: url.pathname, search: url.search, replace },
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
    dispatchEvent: vi.fn(),
  });
  return { storage, replace };
}

function stubFetch(response: Response | Promise<Response>) {
  const fetchMock = vi.fn().mockReturnValue(Promise.resolve(response));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_API_URL', API_URL);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('apiFetch', () => {
  it('mengirim token dan tidak menggandakan garis miring bila alamat API diakhiri "/"', async () => {
    stubSignedInBrowser();
    vi.stubEnv('NEXT_PUBLIC_API_URL', `${API_URL}/`);
    const fetchMock = stubFetch(jsonResponse(200, []));

    await apiFetch('/categories');

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/categories`,
      expect.objectContaining({ headers: { Authorization: 'Bearer token-1' } }),
    );
  });

  it('429 dengan Retry-After menyebutkan berapa detik lagi boleh mencoba', async () => {
    stubSignedInBrowser();
    stubFetch(
      jsonResponse(
        429,
        { statusCode: 429, message: 'Terlalu banyak percobaan. Coba lagi nanti.' },
        { 'Retry-After': '42' },
      ),
    );

    await expect(apiFetch('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 429,
      messages: ['Terlalu banyak percobaan. Coba lagi dalam 42 detik.'],
    });
  });

  it('429 tanpa Retry-After memakai pesan dari backend', async () => {
    stubSignedInBrowser();
    stubFetch(
      jsonResponse(429, { statusCode: 429, message: 'Terlalu banyak percobaan. Coba lagi nanti.' }),
    );

    await expect(apiFetch('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      messages: ['Terlalu banyak percobaan. Coba lagi nanti.'],
    });
  });

  it('401 di luar login menghapus token lalu membuka Masuk dengan alamat asal', async () => {
    const { storage, replace } = stubSignedInBrowser('/books?status=READING&page=2');
    stubFetch(jsonResponse(401, { statusCode: 401, message: 'Unauthorized' }));

    await expect(apiFetch('/books')).rejects.toBeInstanceOf(ApiError);

    expect(storage.has('accessToken')).toBe(false);
    expect(replace).toHaveBeenCalledWith(
      '/login?next=%2Fbooks%3Fstatus%3DREADING%26page%3D2&reason=expired',
    );
  });

  it('401 dari login berarti kredensial salah: tetap di halaman', async () => {
    const { storage, replace } = stubSignedInBrowser('/login');
    stubFetch(jsonResponse(401, { statusCode: 401, message: 'Email atau password salah' }));

    await expect(apiFetch('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 401,
      messages: ['Email atau password salah'],
    });
    expect(storage.has('accessToken')).toBe(true);
    expect(replace).not.toHaveBeenCalled();
  });

  it('backend yang tidak merespons dibatalkan setelah 15 detik', async () => {
    vi.useFakeTimers();
    stubSignedInBrowser();
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init.signal?.addEventListener('abort', () =>
              reject(new DOMException('The operation was aborted.', 'AbortError')),
            );
          }),
      ),
    );

    const settled = apiFetch('/books').catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(15_000);

    await expect(settled).resolves.toMatchObject({
      status: 0,
      messages: ['Server tidak merespons. Coba lagi.'],
    });
  });

  it('backend yang tidak bisa dihubungi menghasilkan pesan koneksi', async () => {
    stubSignedInBrowser();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiFetch('/books')).rejects.toMatchObject({
      status: 0,
      messages: ['Tidak dapat terhubung ke server'],
    });
  });

  it('5xx disembunyikan di balik pesan umum', async () => {
    stubSignedInBrowser();
    stubFetch(jsonResponse(500, { statusCode: 500, message: 'Internal server error' }));

    await expect(apiFetch('/books')).rejects.toMatchObject({
      status: 500,
      messages: ['Terjadi kesalahan, coba lagi'],
    });
  });
});

describe('getBooks', () => {
  it('hanya mengirim parameter yang terisi', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { data: [], meta: { page: 2, limit: 10, total: 0, totalPages: 0 } }),
    );

    await getBooks({ page: 2, search: 'clean code', status: '', categoryId: '', sort: 'newest' });

    expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/books?search=clean+code&page=2`);
  });

  it('mengirim urutan selain terbaru', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }),
    );

    await getBooks({ page: 1, search: '', status: '', categoryId: '', sort: 'author' });

    expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/books?sort=author`);
  });

  it('tanpa filter memanggil /books saja', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }),
    );

    await getBooks({ page: 1, search: '', status: '', categoryId: '', sort: 'newest' });

    expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/books`);
  });
});
