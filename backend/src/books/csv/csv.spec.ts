import {
  CsvSyntaxError,
  parseCsv,
  protectFormula,
  toCsvRow,
  unprotectFormula,
} from './csv.js';

describe('toCsvRow', () => {
  it('menulis field biasa apa adanya, dipisah koma', () => {
    expect(toCsvRow(['Dune', 'Frank Herbert'])).toBe('Dune,Frank Herbert');
  });

  it('mengapit field berisi koma, tanda kutip, atau baris baru', () => {
    expect(toCsvRow(['Rumah, Kenangan', 'Dia berkata "halo"', 'a\nb'])).toBe(
      '"Rumah, Kenangan","Dia berkata ""halo""","a\nb"',
    );
  });
});

describe('parseCsv', () => {
  it('membaca baris yang dipisah CRLF atau LF', () => {
    expect(
      parseCsv('Judul,Penulis\r\nDune,Frank Herbert\nCosmos,Carl Sagan'),
    ).toEqual([
      ['Judul', 'Penulis'],
      ['Dune', 'Frank Herbert'],
      ['Cosmos', 'Carl Sagan'],
    ]);
  });

  it('membuang BOM di awal file', () => {
    expect(parseCsv('\uFEFFJudul,Penulis')).toEqual([['Judul', 'Penulis']]);
  });

  it('memakai titik koma bila baris pertama dipisah titik koma', () => {
    expect(parseCsv('Judul;Penulis\nRumah, Kenangan;Ani')).toEqual([
      ['Judul', 'Penulis'],
      ['Rumah, Kenangan', 'Ani'],
    ]);
  });

  it('membaca field ber-kutip berisi pemisah, kutip ganda, dan baris baru', () => {
    expect(parseCsv('"a,b","say ""hi""","line 1\r\nline 2"')).toEqual([
      ['a,b', 'say "hi"', 'line 1\r\nline 2'],
    ]);
  });

  it('mengabaikan baris baru di akhir file', () => {
    expect(parseCsv('Judul,Penulis\r\n')).toEqual([['Judul', 'Penulis']]);
  });

  it('menolak tanda kutip yang tidak ditutup', () => {
    expect(() => parseCsv('"Dune,Frank Herbert')).toThrow(CsvSyntaxError);
  });

  it('hasil toCsvRow terbaca kembali menjadi field yang sama', () => {
    const rows = [
      ['Judul', 'Penulis'],
      ['Rumah, Kenangan', 'Dia berkata "halo"'],
      ['baris\npertama', ''],
    ];

    expect(parseCsv(rows.map(toCsvRow).join('\r\n'))).toEqual(rows);
  });
});

describe('protectFormula dan unprotectFormula', () => {
  it.each(['=1+1', '+62', '-gaya', '@user', '\tTab'])(
    '%j diberi awalan apostrof agar tidak dijalankan spreadsheet sebagai formula',
    (value) => {
      expect(protectFormula(value)).toBe(`'${value}`);
      expect(unprotectFormula(protectFormula(value))).toBe(value);
    },
  );

  it.each(['Dune', "'Twas the Night", ''])('%j tidak diubah', (value) => {
    expect(protectFormula(value)).toBe(value);
    expect(unprotectFormula(value)).toBe(value);
  });
});
