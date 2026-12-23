import { createDateReader } from './csv-date.js';

const possibleDates = (text: string, allDates: string[] = [text]) =>
  createDateReader(allDates)(text);

describe('createDateReader', () => {
  it('membaca TTTT-BB-HH apa pun isi file lainnya', () => {
    expect(possibleDates('2026-01-17', ['2026-01-17', '03/04/2026'])).toEqual([
      '2026-01-17',
    ]);
  });

  it.each([
    ['hari dulu (Excel Indonesia)', ['03/01/2026', '17/01/2026']],
    ['bulan dulu (Excel Amerika)', ['1/3/2026', '1/17/2026']],
  ])(
    'mengenali urutan %s dari tanggal lain di file yang hanya punya satu arti',
    (_name, dates) => {
      const read = createDateReader(dates);

      expect(dates.map(read)).toEqual([['2026-01-03'], ['2026-01-17']]);
    },
  );

  it('menerima hari dan bulan yang sama karena artinya hanya satu', () => {
    expect(possibleDates('5/5/2026')).toEqual(['2026-05-05']);
  });

  it.each([
    ['tidak ada petunjuk', ['03/04/2026', '2026-01-17']],
    ['petunjuknya bertentangan', ['03/04/2026', '17/01/2026', '1/17/2026']],
  ])('menyebut kedua arti dan tidak menebak bila %s', (_name, dates) => {
    expect(possibleDates('03/04/2026', dates)).toEqual([
      '2026-04-03',
      '2026-03-04',
    ]);
  });

  it.each([
    '',
    'kemarin',
    '17-01-2026',
    '17/01/26',
    '2026/01/17',
    '2026-02-30',
    '30/02/2026',
    '32/01/2026',
    '13/13/2026',
    '0/5/2026',
  ])('tidak mengenali %j', (text) => {
    expect(possibleDates(text)).toEqual([]);
  });
});
