import type { BookInput } from './api';
import { yearOf } from './date';
import { isIsbn } from './isbn';
import { DATE_LABELS } from './labels';
import { DATE_FIELDS_BY_STATUS, EARLIEST_READING_DATE } from './readingDates';
import type { IsoDate } from './types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EARLIEST_PUBLISHED_YEAR = 1000;
const MAX_PAGE_COUNT = 99999;

function validateEmail(email: string): string[] {
  if (!email) return ['Email wajib diisi.'];
  if (email.length > 255) return ['Email maksimal 255 karakter.'];
  if (!EMAIL_PATTERN.test(email)) return ['Format email tidak valid.'];
  return [];
}

function validateNewPassword(password: string, label: string): string[] {
  if (password.length < 8) return [`${label} minimal 8 karakter.`];
  if (password.length > 72) return [`${label} maksimal 72 karakter.`];
  return [];
}

function validateExistingPassword(password: string, label: string): string[] {
  if (!password) return [`${label} wajib diisi.`];
  if (password.length > 72) return [`${label} maksimal 72 karakter.`];
  return [];
}

export function validateName(value: string): string[] {
  const name = value.trim();
  if (!name) return ['Nama wajib diisi.'];
  if (name.length > 100) return ['Nama maksimal 100 karakter.'];
  return [];
}

export function validateRegister(values: {
  name: string;
  email: string;
  password: string;
}): string[] {
  return [
    ...validateName(values.name),
    ...validateEmail(values.email.trim()),
    ...validateNewPassword(values.password, 'Password'),
  ];
}

export function validateLogin(values: { email: string; password: string }): string[] {
  return [
    ...validateEmail(values.email.trim()),
    ...validateExistingPassword(values.password, 'Password'),
  ];
}

export function validateCurrentPassword(password: string): string[] {
  return validateExistingPassword(password, 'Password saat ini');
}

export function validatePasswordChange(values: {
  currentPassword: string;
  newPassword: string;
  repeatedPassword: string;
}): string[] {
  const { currentPassword, newPassword, repeatedPassword } = values;
  const errors = [
    ...validateCurrentPassword(currentPassword),
    ...validateNewPassword(newPassword, 'Password baru'),
  ];

  if (newPassword && newPassword === currentPassword) {
    errors.push('Password baru harus berbeda dari password saat ini.');
  }
  if (repeatedPassword !== newPassword) {
    errors.push('"Ulangi password baru" harus sama dengan password baru.');
  }

  return errors;
}

export function validateBook(book: BookInput, today: IsoDate): string[] {
  const errors: string[] = [];
  const title = book.title.trim();
  const author = book.author.trim();

  if (!title) errors.push('Judul wajib diisi.');
  else if (title.length > 200) errors.push('Judul maksimal 200 karakter.');

  if (!author) errors.push('Penulis wajib diisi.');
  else if (author.length > 150) errors.push('Penulis maksimal 150 karakter.');

  return [...errors, ...validateReadingDates(book, today), ...validateDetails(book, today)];
}

function validateReadingDates(book: BookInput, today: IsoDate): string[] {
  const errors = DATE_FIELDS_BY_STATUS[book.status]
    .filter((field) => {
      const date = book[field];
      return date && (date < EARLIEST_READING_DATE || date > today);
    })
    .map((field) => `${DATE_LABELS[field]} harus antara 1 Januari 1900 dan hari ini.`);

  const { startedOn, finishedOn } = book;
  if (startedOn && finishedOn && finishedOn < startedOn) {
    errors.push('Tanggal selesai tidak boleh sebelum tanggal mulai.');
  }
  return errors;
}

function validateDetails(
  { publishedYear, pageCount, isbn, notes }: BookInput,
  today: IsoDate,
): string[] {
  const nextYear = Number(yearOf(today)) + 1;
  const errors = [
    ...validateNumber(publishedYear, 'Tahun terbit', EARLIEST_PUBLISHED_YEAR, nextYear),
    ...validateNumber(pageCount, 'Jumlah halaman', 1, MAX_PAGE_COUNT),
  ];
  if (isbn && !isIsbn(isbn)) {
    errors.push('ISBN tidak valid. Periksa lagi 10 atau 13 angkanya.');
  }
  if (notes && notes.length > 2000) {
    errors.push('Catatan maksimal 2000 karakter.');
  }
  return errors;
}

function validateNumber(value: number | null, label: string, min: number, max: number): string[] {
  const isValid = value === null || (value >= min && value <= max);
  return isValid ? [] : [`${label} harus berupa angka ${min} sampai ${max}.`];
}
