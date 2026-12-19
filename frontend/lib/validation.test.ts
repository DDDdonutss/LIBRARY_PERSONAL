import { describe, expect, it } from 'vitest';
import { validateBook, validateLogin, validateRegister } from './validation';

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
