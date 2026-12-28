const SEPARATORS = /[\s\p{Dash_Punctuation}]+/gu;
const ISBN_10_PATTERN = /^\d{9}[\dX]$/;
const ISBN_13_PATTERN = /^97[89]\d{10}$/;

export function normalizeIsbn(text: string): string {
  return text.replace(SEPARATORS, '').toUpperCase();
}

export function isIsbn(isbn: string): boolean {
  if (ISBN_10_PATTERN.test(isbn)) return weightedSum(isbn, (index) => 10 - index) % 11 === 0;
  if (ISBN_13_PATTERN.test(isbn)) return weightedSum(isbn, (index) => 1 + 2 * (index % 2)) % 10 === 0;
  return false;
}

function weightedSum(isbn: string, weightAt: (index: number) => number): number {
  return [...isbn].reduce((sum, digit, index) => sum + weightAt(index) * digitValue(digit), 0);
}

function digitValue(digit: string): number {
  return digit === 'X' ? 10 : Number(digit);
}
