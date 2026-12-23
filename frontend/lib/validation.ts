import type { BookInput } from './api';
import { DATE_LABELS } from './labels';
import { DATE_FIELDS_BY_STATUS, EARLIEST_READING_DATE } from './readingDates';
import type { IsoDate } from './types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateEmail(email: string): string[] {
  if (!email) return ['Email wajib diisi.'];
  if (email.length > 255) return ['Email maksimal 255 karakter.'];
  if (!EMAIL_PATTERN.test(email)) return ['Format email tidak valid.'];
  return [];
}

export function validateRegister(values: {
  name: string;
  email: string;
  password: string;
}): string[] {
  const errors: string[] = [];
  const name = values.name.trim();

  if (!name) errors.push('Nama wajib diisi.');
  else if (name.length > 100) errors.push('Nama maksimal 100 karakter.');

  errors.push(...validateEmail(values.email.trim()));

  if (values.password.length < 8) errors.push('Password minimal 8 karakter.');
  else if (values.password.length > 72) errors.push('Password maksimal 72 karakter.');

  return errors;
}

export function validateLogin(values: { email: string; password: string }): string[] {
  const errors = validateEmail(values.email.trim());

  if (!values.password) errors.push('Password wajib diisi.');
  else if (values.password.length > 72) errors.push('Password maksimal 72 karakter.');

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

  return [...errors, ...validateReadingDates(book, today)];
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
