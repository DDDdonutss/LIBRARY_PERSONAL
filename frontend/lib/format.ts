import type { IsoDate, IsoDateTime } from './types';

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const dateTimeFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDate(value: IsoDate): string {
  return dateFormat.format(Date.parse(value));
}

export function formatDateTime(value: IsoDateTime): string {
  return dateTimeFormat.format(Date.parse(value));
}
