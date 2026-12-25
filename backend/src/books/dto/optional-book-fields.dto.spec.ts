import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { MAX_NOTES_LENGTH } from '../book-limits.js';
import { OptionalBookFieldsDto } from './optional-book-fields.dto.js';

const read = (fields: object) => plainToInstance(OptionalBookFieldsDto, fields);

const messagesFor = async (fields: object) => {
  const errors = await validate(read(fields));
  return errors.flatMap(({ constraints = {} }) => Object.values(constraints));
};

describe('OptionalBookFieldsDto', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-25T09:00:00.000Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    { rating: 1 },
    { rating: 5 },
    { notes: 'a'.repeat(MAX_NOTES_LENGTH) },
    { publishedYear: 1000 },
    { publishedYear: 2027 },
    { pageCount: 1 },
    { pageCount: 99_999 },
    { isbn: '978-979-3062-79-2' },
  ])('menerima %j', async (fields) => {
    await expect(messagesFor(fields)).resolves.toEqual([]);
  });

  it.each(['rating', 'notes', 'publishedYear', 'pageCount', 'isbn'])(
    '%s boleh null untuk mengosongkannya',
    async (field) => {
      await expect(messagesFor({ [field]: null })).resolves.toEqual([]);
    },
  );

  it.each([
    [{ rating: 0 }, 'rating must not be less than 1'],
    [{ rating: 6 }, 'rating must not be greater than 5'],
    [{ rating: 4.5 }, 'rating must be an integer number'],
    [{ rating: '5' }, 'rating must be an integer number'],
    [{ notes: '   ' }, 'notes should not be empty'],
    [
      { notes: 'a'.repeat(MAX_NOTES_LENGTH + 1) },
      'notes must be shorter than or equal to 2000 characters',
    ],
    [{ notes: 5 }, 'notes must be a string'],
    [
      { publishedYear: 999 },
      'publishedYear must be a year from 1000 to next year',
    ],
    [
      { publishedYear: 2028 },
      'publishedYear must be a year from 1000 to next year',
    ],
    [
      { publishedYear: 2005.5 },
      'publishedYear must be a year from 1000 to next year',
    ],
    [
      { publishedYear: '2005' },
      'publishedYear must be a year from 1000 to next year',
    ],
    [{ pageCount: 0 }, 'pageCount must not be less than 1'],
    [{ pageCount: 100_000 }, 'pageCount must not be greater than 99999'],
    [{ pageCount: 1.5 }, 'pageCount must be an integer number'],
    [{ isbn: '978-979-3062-79-3' }, 'isbn must be a valid ISBN-10 or ISBN-13'],
    [{ isbn: '' }, 'isbn must be a valid ISBN-10 or ISBN-13'],
    [{ isbn: 9789793062792 }, 'isbn must be a valid ISBN-10 or ISBN-13'],
  ])('menolak %j', async (fields, message) => {
    await expect(messagesFor(fields)).resolves.toContain(message);
  });

  it('tahun depan dihitung dari zona waktu yang paling awal berganti tahun', async () => {
    vi.setSystemTime(new Date('2026-12-31T09:59:59.000Z'));
    await expect(messagesFor({ publishedYear: 2028 })).resolves.toHaveLength(1);

    vi.setSystemTime(new Date('2026-12-31T10:00:00.000Z'));
    await expect(messagesFor({ publishedYear: 2028 })).resolves.toEqual([]);
  });

  it('menyimpan ISBN tanpa pemisah, dan catatan tanpa spasi di awal dan akhir tetapi dengan baris barunya', () => {
    expect(
      read({ isbn: '0-8044-2957-x', notes: '  Bab 1\n\n- lucu  \n' }),
    ).toMatchObject({ isbn: '080442957X', notes: 'Bab 1\n\n- lucu' });
  });
});
