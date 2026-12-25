import { isISBN } from 'class-validator';

const SEPARATORS = /[\s\p{Dash_Punctuation}]+/gu;
const ISBN_PATTERN = /^(?:\d{9}[\dX]|97[89]\d{10})$/;
const ISBN_13_LENGTH = 13;
const ISBN_13_PREFIX_LENGTH = 3;
const DIGITS_BEFORE_ISBN_10_CHECK_DIGIT = 9;

export function normalizeIsbn(text: string): string {
  return text.replace(SEPARATORS, '').toUpperCase();
}

export function isIsbn(value: unknown): value is string {
  return typeof value === 'string' && ISBN_PATTERN.test(value) && isISBN(value);
}

export function hyphenateIsbn(isbn: string): string {
  const hyphenPosition =
    isbn.length === ISBN_13_LENGTH
      ? ISBN_13_PREFIX_LENGTH
      : DIGITS_BEFORE_ISBN_10_CHECK_DIGIT;
  return `${isbn.slice(0, hyphenPosition)}-${isbn.slice(hyphenPosition)}`;
}
