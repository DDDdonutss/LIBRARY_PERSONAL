import type { IsoDateTime } from './types';

const dateTimeFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDateTime(value: IsoDateTime): string {
  return dateTimeFormat.format(Date.parse(value));
}
