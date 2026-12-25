import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { MAX_BOOK_IDS } from './book-ids.dto.js';
import { BulkUpdateBooksDto } from './bulk-update-books.dto.js';

const BOOK_ID = '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e';
const CATEGORY_ID = '6f1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d';

const invalidProperties = async (body: object) => {
  const errors = await validate(plainToInstance(BulkUpdateBooksDto, body));
  return errors.map((error) => error.property);
};

const sameIdTimes = (count: number) =>
  Array.from({ length: count }, () => BOOK_ID);

describe('BulkUpdateBooksDto.ids', () => {
  it('menerima satu sampai 5.000 id', async () => {
    expect(MAX_BOOK_IDS).toBe(5000);
    await expect(invalidProperties({ ids: [BOOK_ID] })).resolves.toEqual([]);
    await expect(
      invalidProperties({ ids: sameIdTimes(MAX_BOOK_IDS) }),
    ).resolves.toEqual([]);
  });

  it.each<[string, unknown]>([
    ['tidak ada', undefined],
    ['null', null],
    ['bukan array', BOOK_ID],
    ['array kosong', []],
    ['memuat id yang bukan UUID', [BOOK_ID, 'bukan-uuid']],
    ['memuat null', [BOOK_ID, null]],
    ['lebih dari 5.000 id', sameIdTimes(MAX_BOOK_IDS + 1)],
  ])('ditolak bila %s', async (_name, ids) => {
    await expect(invalidProperties({ ids })).resolves.toEqual(['ids']);
  });
});

describe('BulkUpdateBooksDto.status dan categoryId', () => {
  it.each([
    { status: 'READING' },
    { categoryId: CATEGORY_ID },
    { categoryId: null },
    { status: 'COMPLETED', categoryId: null },
  ])('menerima %j', async (changes) => {
    await expect(
      invalidProperties({ ids: [BOOK_ID], ...changes }),
    ).resolves.toEqual([]);
  });

  it.each([
    [{ status: null }, 'status'],
    [{ status: 'DIBACA' }, 'status'],
    [{ categoryId: '' }, 'categoryId'],
    [{ categoryId: 'none' }, 'categoryId'],
  ])('menolak %j', async (changes, property) => {
    await expect(
      invalidProperties({ ids: [BOOK_ID], ...changes }),
    ).resolves.toEqual([property]);
  });
});
