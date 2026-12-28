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

describe('QueryBooksDto.categoryId', () => {
  it.each(['2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e', 'none'])(
    'categoryId=%s diterima',
    async (categoryId) => {
      await expect(invalidProperties({ categoryId })).resolves.toEqual([]);
    },
  );

  it.each(['', 'null', 'NONE', 'bukan-uuid'])(
    'categoryId=%j ditolak',
    async (categoryId) => {
      await expect(invalidProperties({ categoryId })).resolves.toEqual([
        'categoryId',
      ]);
    },
  );
});

describe('QueryBooksDto.title dan author', () => {
  it('di-trim, sama seperti saat buku disimpan', () => {
    const query = plainToInstance(QueryBooksDto, {
      title: '  Dune ',
      author: ' Frank Herbert  ',
    });

    expect(query).toMatchObject({ title: 'Dune', author: 'Frank Herbert' });
  });

  it('panjang maksimal sama dengan batas judul dan penulis buku', async () => {
    await expect(
      invalidProperties({ title: 'a'.repeat(200), author: 'a'.repeat(150) }),
    ).resolves.toEqual([]);
    await expect(
      invalidProperties({ title: 'a'.repeat(201), author: 'a'.repeat(151) }),
    ).resolves.toEqual(['title', 'author']);
  });

  it('kosong atau hanya spasi ditolak, bukan diabaikan', async () => {
    await expect(
      invalidProperties({ title: '', author: '   ' }),
    ).resolves.toEqual(['title', 'author']);
  });
});
