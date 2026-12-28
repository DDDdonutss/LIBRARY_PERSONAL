import { trimString, trimText } from './trim-string.js';

describe('trimText', () => {
  it('membuang spasi dan baris kosong di awal dan akhir, bukan di tengah', () => {
    expect(trimText('\n Bab 1\n\n- lucu \t')).toBe('Bab 1\n\n- lucu');
  });

  it.each([
    ['Du\0ne', 'Dune'],
    ['\0 Dune \0', 'Dune'],
    ['\0', ''],
  ])(
    'membuang karakter NUL yang ditolak PostgreSQL dari %j',
    (text, trimmed) => {
      expect(trimText(text)).toBe(trimmed);
    },
  );
});

describe('trimString', () => {
  it('merapikan teks dan membiarkan nilai lain untuk ditolak validator', () => {
    expect(trimString({ value: ' Dune ' })).toBe('Dune');
    expect(trimString({ value: 5 })).toBe(5);
    expect(trimString({ value: null })).toBeNull();
  });
});
