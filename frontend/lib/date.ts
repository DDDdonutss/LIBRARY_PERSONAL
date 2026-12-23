import type { IsoDate } from './types';

export function toLocalDate(date: Date): IsoDate {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

export function localToday(): IsoDate {
  return toLocalDate(new Date());
}

export function yearOf(date: IsoDate): string {
  return date.slice(0, 4);
}
