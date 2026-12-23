import { describe, expect, it } from 'vitest';
import { toLocalDate } from './date';

describe('toLocalDate', () => {
  it.each([
    [new Date(2026, 0, 5, 0, 0), '2026-01-05'],
    [new Date(2026, 11, 31, 23, 59), '2026-12-31'],
  ])('memakai tanggal di jam komputer, bukan tanggal UTC', (date, expected) => {
    expect(toLocalDate(date)).toBe(expected);
  });
});
