const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_ONLY_LENGTH = 'YYYY-MM-DD'.length;
const FURTHEST_AHEAD_OF_UTC_MS = 14 * 60 * 60 * 1000;

export function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, DATE_ONLY_LENGTH);
}

export function fromDateOnly(text: string): Date {
  return new Date(`${text}T00:00:00.000Z`);
}

export function isDateOnly(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_ONLY_PATTERN.test(value)) {
    return false;
  }
  const date = fromDateOnly(value);
  return !Number.isNaN(date.getTime()) && toDateOnly(date) === value;
}

export function latestDateWorldwide(now = new Date()): string {
  return toDateOnly(new Date(now.getTime() + FURTHEST_AHEAD_OF_UTC_MS));
}
