import {
  fromDateOnly,
  isDateOnly,
  latestDateWorldwide,
  toDateOnly,
} from './date-only.js';

describe('isDateOnly', () => {
  it.each(['2026-12-23', '2024-02-29', '1900-01-01'])(
    'menerima %s',
    (value) => {
      expect(isDateOnly(value)).toBe(true);
    },
  );

  it.each([
    '2026-02-29',
    '2026-02-30',
    '2026-13-01',
    '2026-00-10',
    '2026-1-5',
    '23/12/2026',
    '2026-12-23T00:00:00.000Z',
    ' 2026-12-23',
    'kemarin',
    '',
    20261223,
    null,
  ])('menolak %j', (value) => {
    expect(isDateOnly(value)).toBe(false);
  });
});

describe('fromDateOnly dan toDateOnly', () => {
  it('memakai tengah malam UTC sehingga tanggal tidak bergeser di zona waktu mana pun', () => {
    const date = fromDateOnly('2026-12-23');

    expect(date.toISOString()).toBe('2026-12-23T00:00:00.000Z');
    expect(toDateOnly(date)).toBe('2026-12-23');
  });
});

describe('latestDateWorldwide', () => {
  it.each([
    ['2026-12-23T09:59:59.999Z', '2026-12-23'],
    ['2026-12-23T10:00:00.000Z', '2026-12-24'],
  ])(
    'pada %s, tanggal paling maju di dunia (UTC+14) adalah %s',
    (now, expected) => {
      expect(latestDateWorldwide(new Date(now))).toBe(expected);
    },
  );
});
