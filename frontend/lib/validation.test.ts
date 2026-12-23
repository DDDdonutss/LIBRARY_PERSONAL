import { describe, expect, it } from 'vitest';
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
  it('mewajibkan judul dan penulis yang bukan spasi saja', () => {
    expect(validateBook({ title: '  ', author: '' })).toEqual([
      'Judul wajib diisi.',
      'Penulis wajib diisi.',
    ]);
  });

  it('membatasi panjang judul dan penulis', () => {
    expect(validateBook({ title: 'x'.repeat(201), author: 'y'.repeat(151) })).toEqual([
      'Judul maksimal 200 karakter.',
      'Penulis maksimal 150 karakter.',
    ]);
  });
});
