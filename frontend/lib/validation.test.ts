import { describe, expect, it } from 'vitest';
import type { BookInput } from './api';
import {
  validateBook,
  validateCurrentPassword,
  validateLogin,
  validateName,
  validatePasswordChange,
  validateRegister,
} from './validation';

const VALID_REGISTRATION = {
  name: 'Panji',
  email: 'panji@example.com',
  password: 'password123',
};

describe('validateRegister', () => {
  it('menerima isian yang lengkap', () => {
    expect(validateRegister(VALID_REGISTRATION)).toEqual([]);
  });

  it('menolak nama yang hanya berisi spasi', () => {
    expect(validateRegister({ ...VALID_REGISTRATION, name: '   ' })).toEqual([
      'Nama wajib diisi.',
    ]);
  });

  it.each(['a@b.c', 'panji@example', 'panji example.com', 'panji@@example.com'])(
    'menolak email %s yang juga ditolak backend',
    (email) => {
      expect(validateRegister({ ...VALID_REGISTRATION, email })).toEqual([
        'Format email tidak valid.',
      ]);
    },
  );

  it('menerima email berspasi di awal dan akhir karena dikirim setelah di-trim', () => {
    expect(validateRegister({ ...VALID_REGISTRATION, email: '  panji@example.com ' })).toEqual(
      [],
    );
  });

  it.each([
    ['1234567', 'Password minimal 8 karakter.'],
    ['x'.repeat(73), 'Password maksimal 72 karakter.'],
  ])('menolak password %s', (password, message) => {
    expect(validateRegister({ ...VALID_REGISTRATION, password })).toEqual([message]);
  });
});

describe('validateLogin', () => {
  it('mewajibkan email dan password', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual([
      'Email wajib diisi.',
      'Password wajib diisi.',
    ]);
  });
});

describe('validateName', () => {
  it('menerima nama sampai 100 karakter tanpa menghitung spasi di awal dan akhir', () => {
    expect(validateName(`  ${'x'.repeat(100)}  `)).toEqual([]);
  });

  it.each([
    ['   ', 'Nama wajib diisi.'],
    ['x'.repeat(101), 'Nama maksimal 100 karakter.'],
  ])('menolak %j', (name, message) => {
    expect(validateName(name)).toEqual([message]);
  });
});

describe('validateCurrentPassword', () => {
  it('menerima password yang terisi', () => {
    expect(validateCurrentPassword('password123')).toEqual([]);
  });

  it.each([
    ['', 'Password saat ini wajib diisi.'],
    ['x'.repeat(73), 'Password saat ini maksimal 72 karakter.'],
  ])('menolak %j', (password, message) => {
    expect(validateCurrentPassword(password)).toEqual([message]);
  });
});

describe('validatePasswordChange', () => {
  const VALID_CHANGE = {
    currentPassword: 'password123',
    newPassword: 'password-baru-456',
    repeatedPassword: 'password-baru-456',
  };

  it('menerima password baru yang diulang dengan sama', () => {
    expect(validatePasswordChange(VALID_CHANGE)).toEqual([]);
  });

  it.each([
    ['x'.repeat(7), 'Password baru minimal 8 karakter.'],
    ['x'.repeat(73), 'Password baru maksimal 72 karakter.'],
    [VALID_CHANGE.currentPassword, 'Password baru harus berbeda dari password saat ini.'],
  ])('menolak password baru %s', (newPassword, message) => {
    expect(
      validatePasswordChange({ ...VALID_CHANGE, newPassword, repeatedPassword: newPassword }),
    ).toEqual([message]);
  });

  it('menolak ulangan yang berbeda, karena salah ketik akan mengunci akun', () => {
    expect(
      validatePasswordChange({ ...VALID_CHANGE, repeatedPassword: 'password-baru-457' }),
    ).toEqual(['"Ulangi password baru" harus sama dengan password baru.']);
  });

  it('isian kosong menyebutkan semua yang kurang', () => {
    expect(
      validatePasswordChange({ currentPassword: '', newPassword: '', repeatedPassword: '' }),
    ).toEqual(['Password saat ini wajib diisi.', 'Password baru minimal 8 karakter.']);
  });
});

describe('validateBook', () => {
  const TODAY = '2026-12-24';
  const FINISHED_BOOK: BookInput = {
    title: 'Dune',
    author: 'Frank Herbert',
    status: 'COMPLETED',
    startedOn: '2026-01-03',
    finishedOn: '2026-01-17',
    rating: null,
    notes: null,
    publishedYear: null,
    pageCount: null,
    isbn: null,
    categoryId: null,
  };

  it('mewajibkan judul dan penulis yang bukan spasi saja', () => {
    expect(validateBook({ ...FINISHED_BOOK, title: '  ', author: '' }, TODAY)).toEqual([
      'Judul wajib diisi.',
      'Penulis wajib diisi.',
    ]);
  });

  it('membatasi panjang judul dan penulis', () => {
    expect(
      validateBook(
        { ...FINISHED_BOOK, title: 'x'.repeat(201), author: 'y'.repeat(151) },
        TODAY,
      ),
    ).toEqual(['Judul maksimal 200 karakter.', 'Penulis maksimal 150 karakter.']);
  });

  it.each<[string, Partial<BookInput>]>([
    ['tanpa tanggal', { startedOn: null, finishedOn: null }],
    ['mulai dan selesai di hari yang sama', { startedOn: '2026-01-17' }],
    ['selesai hari ini', { finishedOn: TODAY }],
    ['mulai pada tanggal paling awal', { startedOn: '1900-01-01' }],
  ])('menerima buku %s', (_name, dates) => {
    expect(validateBook({ ...FINISHED_BOOK, ...dates }, TODAY)).toEqual([]);
  });

  it.each<[Partial<BookInput>, string]>([
    [{ startedOn: '0026-01-03' }, 'Tanggal mulai harus antara 1 Januari 1900 dan hari ini.'],
    [{ finishedOn: '2026-12-25' }, 'Tanggal selesai harus antara 1 Januari 1900 dan hari ini.'],
    [{ finishedOn: '2026-01-02' }, 'Tanggal selesai tidak boleh sebelum tanggal mulai.'],
  ])('menolak %j', (dates, message) => {
    expect(validateBook({ ...FINISHED_BOOK, ...dates }, TODAY)).toEqual([message]);
  });

  it.each<Partial<BookInput>>([
    { notes: 'x'.repeat(2000) },
    { publishedYear: 1000 },
    { publishedYear: 2027 },
    { pageCount: 1 },
    { pageCount: 99_999 },
    { isbn: '9789793062792' },
    { isbn: '080442957X' },
  ])('menerima %j', (details) => {
    expect(validateBook({ ...FINISHED_BOOK, ...details }, TODAY)).toEqual([]);
  });

  it.each<[string, Partial<BookInput>, string]>([
    ['tahun sebelum 1000', { publishedYear: 999 }, 'Tahun terbit harus berupa angka 1000 sampai 2027.'],
    ['tahun setelah tahun depan', { publishedYear: 2028 }, 'Tahun terbit harus berupa angka 1000 sampai 2027.'],
    ['tahun yang bukan angka', { publishedYear: NaN }, 'Tahun terbit harus berupa angka 1000 sampai 2027.'],
    ['nol halaman', { pageCount: 0 }, 'Jumlah halaman harus berupa angka 1 sampai 99999.'],
    ['halaman terlalu banyak', { pageCount: 100_000 }, 'Jumlah halaman harus berupa angka 1 sampai 99999.'],
    ['halaman yang bukan angka', { pageCount: NaN }, 'Jumlah halaman harus berupa angka 1 sampai 99999.'],
    ['ISBN salah ketik', { isbn: '9789793062793' }, 'ISBN tidak valid. Periksa lagi 10 atau 13 angkanya.'],
    ['catatan terlalu panjang', { notes: 'x'.repeat(2001) }, 'Catatan maksimal 2000 karakter.'],
  ])('menolak %s', (_name, details, message) => {
    expect(validateBook({ ...FINISHED_BOOK, ...details }, TODAY)).toEqual([message]);
  });
});
