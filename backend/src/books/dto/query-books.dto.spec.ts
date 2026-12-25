import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { MAX_PAGE, MAX_PAGE_LIMIT, QueryBooksDto } from './query-books.dto.js';

const invalidProperties = async (query: Record<string, string>) => {
  const errors = await validate(plainToInstance(QueryBooksDto, query));
  return errors.map((error) => error.property);
};

describe('QueryBooksDto.page', () => {
  it('offset terbesar ((MAX_PAGE - 1) × MAX_PAGE_LIMIT) adalah bilangan bulat aman', () => {
    expect(Number.isSafeInteger((MAX_PAGE - 1) * MAX_PAGE_LIMIT)).toBe(true);
  });

  it('page = MAX_PAGE dengan limit maksimal diterima', async () => {
    await expect(
      invalidProperties({
        page: String(MAX_PAGE),
        limit: String(MAX_PAGE_LIMIT),
      }),
    ).resolves.toEqual([]);
  });

  it.each(['0', String(MAX_PAGE + 1), '1e20', '1.5', 'abc'])(
    'page=%s ditolak',
    async (page) => {
      await expect(invalidProperties({ page })).resolves.toEqual(['page']);
    },
  );
});

describe('QueryBooksDto.sort', () => {
  it('tanpa sort → urutan terbaru', () => {
    expect(plainToInstance(QueryBooksDto, {}).sort).toBe('newest');
  });

  it.each(['newest', 'title', 'author', 'finished', 'rating'])(
    'sort=%s diterima',
    async (sort) => {
      await expect(invalidProperties({ sort })).resolves.toEqual([]);
    },
  );

  it.each(['', 'judul', 'TITLE', 'createdAt'])(
    'sort=%j ditolak',
    async (sort) => {
      await expect(invalidProperties({ sort })).resolves.toEqual(['sort']);
    },
  );
});

describe('QueryBooksDto.finishedYear', () => {
  it.each(['1900', '2026', '9999'])(
    'finishedYear=%s diterima',
    async (finishedYear) => {
      await expect(invalidProperties({ finishedYear })).resolves.toEqual([]);
    },
  );

  it.each(['', '1899', '10000', '2026.5', 'abc'])(
    'finishedYear=%j ditolak',
    async (finishedYear) => {
      await expect(invalidProperties({ finishedYear })).resolves.toEqual([
        'finishedYear',
      ]);
    },
  );
});
