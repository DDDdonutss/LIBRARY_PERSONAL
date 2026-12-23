import { describe, expect, it } from 'vitest';
import { formatDate, formatLongDate } from './format';

describe('formatDate', () => {
  it.each([
    ['2026-01-03', '3 Jan 2026'],
    ['2026-12-31', '31 Des 2026'],
  ])('menulis %s sebagai %s di zona waktu mana pun', (date, expected) => {
    expect(formatDate(date)).toBe(expected);
  });
});

describe('formatLongDate', () => {
  it('menulis nama bulan lengkap', () => {
    expect(formatLongDate('2026-12-23')).toBe('23 Desember 2026');
  });
});
