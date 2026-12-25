import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  apiFetch,
  changePassword,
  deleteAccount,
  deleteBooks,
  exportBooksCsv,
  findSameBooks,
  getAllBooks,
  getBooks,
  importBooksCsv,
  updateBooks,
  updateProfile,
} from './api';
import { WHOLE_COLLECTION } from './bookListQuery';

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

describe('Akun', () => {
  it('updateProfile mengirim nama baru dan mengembalikan user', async () => {
    stubSignedInBrowser('/account');
    const user = {
      id: 'user-1',
      name: 'Nama Baru',
      email: 'panji@example.com',
      createdAt: '2026-11-17T00:00:00.000Z',
    };
    const fetchMock = stubFetch(jsonResponse(200, user));

    await expect(updateProfile({ name: 'Nama Baru' })).resolves.toEqual(user);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/me`,
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ name: 'Nama Baru' }) }),
    );
  });

  it('changePassword mengirim password saat ini dan password baru', async () => {
    stubSignedInBrowser('/account');
    const fetchMock = stubFetch(jsonResponse(200, { message: 'Password berhasil diganti' }));
    const input = { currentPassword: 'password123', newPassword: 'password-baru-456' };

    await changePassword(input);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/change-password`,
      expect.objectContaining({ method: 'POST', body: JSON.stringify(input) }),
    );
  });

  it('deleteAccount mengirim password saat ini', async () => {
    stubSignedInBrowser('/account');
    const fetchMock = stubFetch(jsonResponse(200, { message: 'Akun berhasil dihapus' }));

    await deleteAccount({ currentPassword: 'password123' });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/delete-account`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ currentPassword: 'password123' }),
      }),
    );
  });

  it('password saat ini yang salah tidak mengeluarkan user', async () => {
    const { storage, replace } = stubSignedInBrowser('/account');
    stubFetch(
      jsonResponse(400, {
        statusCode: 400,
        error: 'Bad Request',
        message: 'Password saat ini salah',
      }),
    );

    await expect(deleteAccount({ currentPassword: 'salah' })).rejects.toMatchObject({
      messages: ['Password saat ini salah'],
    });
    expect(storage.has('accessToken')).toBe(true);
    expect(replace).not.toHaveBeenCalled();
  });
});

describe('getBooks', () => {
  it('hanya mengirim parameter yang terisi', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { data: [], meta: { page: 2, limit: 10, total: 0, totalPages: 0 } }),
    );

    await getBooks({ ...WHOLE_COLLECTION, page: 2, search: 'clean code' });

    expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/books?search=clean+code&page=2`);
  });

  it('mengirim tahun selesai dan urutan selain terbaru', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }),
    );

    await getBooks({ ...WHOLE_COLLECTION, finishedYear: '2026', sort: 'finished' });

    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API_URL}/books?finishedYear=2026&sort=finished`,
    );
  });

  it('tanpa filter memanggil /books saja', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }),
    );

    await getBooks(WHOLE_COLLECTION);

    expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/books`);
  });
});

describe('getAllBooks', () => {
  const pageOf = (titles: string[], totalPages: number) =>
    jsonResponse(200, { data: titles.map((title) => ({ title })), meta: { totalPages } });

  it('memuat semua halaman berurutan, 100 buku per permintaan, dimulai dari halaman pertama', async () => {
    stubSignedInBrowser();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(pageOf(['Cosmos', 'Dune'], 3))
      .mockResolvedValueOnce(pageOf(['Emma'], 3))
      .mockResolvedValueOnce(pageOf(['Sapiens'], 3));
    vi.stubGlobal('fetch', fetchMock);

    const books = await getAllBooks({ ...WHOLE_COLLECTION, page: 2, finishedYear: '2026' });

    expect(books.map((book) => book.title)).toEqual(['Cosmos', 'Dune', 'Emma', 'Sapiens']);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      `${API_URL}/books?finishedYear=2026&limit=100`,
      `${API_URL}/books?finishedYear=2026&page=2&limit=100`,
      `${API_URL}/books?finishedYear=2026&page=3&limit=100`,
    ]);
  });

  it('koleksi kosong cukup satu permintaan', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(pageOf([], 0));

    await expect(getAllBooks(WHOLE_COLLECTION)).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('findSameBooks', () => {
  it('mencari judul dan penulis yang persis sama dan mengembalikan bukunya', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { data: [{ id: 'book-1', title: 'Clean Code' }], meta: { total: 1 } }),
    );

    const books = await findSameBooks({ title: 'Clean Code', author: 'Robert C. Martin' });

    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API_URL}/books?title=Clean+Code&author=Robert+C.+Martin`,
    );
    expect(books).toEqual([{ id: 'book-1', title: 'Clean Code' }]);
  });
});

describe('Banyak buku sekaligus', () => {
  const IDS = ['book-1', 'book-2'];

  it('updateBooks mengirim id yang dipilih beserta perubahannya saja', async () => {
    stubSignedInBrowser();
    const result = { message: 'Buku berhasil diubah', updated: 2 };
    const fetchMock = stubFetch(jsonResponse(200, result));

    await expect(updateBooks(IDS, { categoryId: null })).resolves.toEqual(result);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_URL}/books/bulk-update`);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ ids: IDS, categoryId: null });
  });

  it('deleteBooks mengirim id yang dipilih', async () => {
    stubSignedInBrowser();
    const result = { message: 'Buku berhasil dihapus', deleted: 2 };
    const fetchMock = stubFetch(jsonResponse(200, result));

    await expect(deleteBooks(IDS)).resolves.toEqual(result);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_URL}/books/bulk-delete`);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ ids: IDS });
  });
});

describe('CSV', () => {
  it('exportBooksCsv mengunduh /books/export sebagai file dengan token', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      new Response('\uFEFFJudul,Penulis\r\n', {
        status: 200,
        headers: { 'Content-Type': 'text/csv; charset=utf-8' },
      }),
    );

    const file = await exportBooksCsv();

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/books/export`,
      expect.objectContaining({ headers: { Authorization: 'Bearer token-1' } }),
    );
    const keepByteOrderMark = new TextDecoder('utf-8', { ignoreBOM: true });
    expect(keepByteOrderMark.decode(await file.arrayBuffer())).toBe('\uFEFFJudul,Penulis\r\n');
  });

  it('body yang ditolak karena terlalu besar dijelaskan dalam bahasa Indonesia', async () => {
    stubSignedInBrowser();
    stubFetch(
      jsonResponse(413, {
        statusCode: 413,
        message: 'request entity too large',
        error: 'Payload Too Large',
      }),
    );

    await expect(importBooksCsv('Judul,Penulis')).rejects.toMatchObject({
      status: 413,
      messages: ['Data terlalu besar untuk dikirim.'],
    });
  });

  it('importBooksCsv mengirim isi file sebagai { csv }', async () => {
    stubSignedInBrowser();
    const fetchMock = stubFetch(
      jsonResponse(200, { message: 'Impor selesai', imported: 1, skipped: 0 }),
    );

    await expect(importBooksCsv('Judul,Penulis\r\nDune,Frank Herbert')).resolves.toEqual({
      message: 'Impor selesai',
      imported: 1,
      skipped: 0,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/books/import`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ csv: 'Judul,Penulis\r\nDune,Frank Herbert' }),
      }),
    );
  });

  it('kesalahan baris dari backend diteruskan sebagai pesan', async () => {
    stubSignedInBrowser();
    stubFetch(
      jsonResponse(400, {
        statusCode: 400,
        error: 'Bad Request',
        message: ['Baris 3: Judul wajib diisi'],
      }),
    );

    await expect(importBooksCsv('Judul,Penulis\r\n,X')).rejects.toMatchObject({
      status: 400,
      messages: ['Baris 3: Judul wajib diisi'],
    });
  });
});
