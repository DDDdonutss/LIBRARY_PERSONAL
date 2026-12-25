import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { BooksService } from './books.service.js';
import { QueryBooksDto } from './dto/query-books.dto.js';

type Status = 'WANT_TO_READ' | 'READING' | 'COMPLETED';

interface GroupRow {
  status: Status;
  categoryId: string | null;
  finishedOn: Date | null;
  _count: { _all: number };
}

const USER_ID = 'user-1';
const SCIENCE = { id: 'cat-science', name: 'Science' };
const HISTORY = { id: 'cat-history', name: 'History' };
const FICTION = { id: 'cat-fiction', name: 'Fiction' };

const row = (
  status: Status,
  categoryId: string | null,
  count: number,
  finishedOn?: string,
): GroupRow => ({
  status,
  categoryId,
  finishedOn: finishedOn ? new Date(finishedOn) : null,
  _count: { _all: count },
});

function setup(
  rows: GroupRow[],
  categories: { id: string; name: string }[] = [],
) {
  const groupBy = vi.fn().mockResolvedValue(rows);
  const findByIds = vi.fn().mockResolvedValue(categories);

  const prisma = { book: { groupBy } };
  const categoriesService = { findByIds };

  const service = new BooksService(prisma as never, categoriesService as never);
  return { service, groupBy, findByIds };
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe('BooksService.findAll', () => {
  function setupList() {
    const findMany = vi.fn().mockReturnValue('find-many-query');
    const count = vi.fn().mockReturnValue('count-query');
    const $transaction = vi.fn().mockResolvedValue([[], 0]);
    const prisma = { book: { findMany, count }, $transaction };
    const service = new BooksService(prisma as never, {} as never);
    return { service, findMany, count };
  }

  const listQuery = (overrides: Partial<QueryBooksDto>): QueryBooksDto =>
    Object.assign(new QueryBooksDto(), overrides);

  it('search mencocokkan judul ATAU penulis, sebagai teks literal', async () => {
    const { service, findMany, count } = setupList();

    await service.findAll(USER_ID, listQuery({ search: '50%_off' }));

    const where = {
      userId: USER_ID,
      OR: [
        { title: { contains: '50\\%\\_off', mode: 'insensitive' } },
        { author: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
    };
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where }));
    expect(count).toHaveBeenCalledWith({ where });
  });

  it('title dan author mencocokkan seluruh teks, sebagai teks literal', async () => {
    const { service, findMany } = setupList();

    await service.findAll(
      USER_ID,
      listQuery({ title: '50%_off', author: 'C\\D' }),
    );

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: USER_ID,
          title: { equals: '50\\%\\_off', mode: 'insensitive' },
          author: { equals: 'C\\\\D', mode: 'insensitive' },
        },
      }),
    );
  });

  it('categoryId=none hanya memuat buku tanpa kategori', async () => {
    const { service, findMany, count } = setupList();

    await service.findAll(USER_ID, listQuery({ categoryId: 'none' }));

    const where = { userId: USER_ID, categoryId: null };
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where }));
    expect(count).toHaveBeenCalledWith({ where });
  });

  it.each([
    ['newest', [{ createdAt: 'desc' }, { id: 'asc' }]],
    ['title', [{ title: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }]],
    ['author', [{ author: 'asc' }, { title: 'asc' }, { id: 'asc' }]],
    [
      'finished',
      [
        { finishedOn: { sort: 'desc', nulls: 'last' } },
        { createdAt: 'desc' },
        { id: 'asc' },
      ],
    ],
    [
      'rating',
      [
        { rating: { sort: 'desc', nulls: 'last' } },
        { createdAt: 'desc' },
        { id: 'asc' },
      ],
    ],
  ] as const)('sort=%s → orderBy %j', async (sort, orderBy) => {
    const { service, findMany } = setupList();

    await service.findAll(USER_ID, listQuery({ sort }));

    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ orderBy }));
  });
});

describe('BooksService.getStats', () => {
  it('memakai SATU groupBy (status, categoryId, finishedOn) yang dibatasi userId', async () => {
    const { service, groupBy } = setup([]);

    await service.getStats(USER_ID);

    expect(groupBy).toHaveBeenCalledTimes(1);
    expect(groupBy).toHaveBeenCalledWith({
      by: ['status', 'categoryId', 'finishedOn'],
      where: { userId: USER_ID },
      _count: { _all: true },
    });
  });

  it('menghitung total, byStatus, dan byCategory dari baris yang sama', async () => {
    const { service, findByIds } = setup(
      [
        row('WANT_TO_READ', SCIENCE.id, 1),
        row('COMPLETED', SCIENCE.id, 1),
        row('READING', HISTORY.id, 1),
        row('READING', FICTION.id, 1),
        row('WANT_TO_READ', null, 1),
      ],
      [SCIENCE, HISTORY, FICTION],
    );

    const stats = await service.getStats(USER_ID);

    expect(stats).toEqual({
      total: 5,
      byStatus: { WANT_TO_READ: 2, READING: 2, COMPLETED: 1 },
      byCategory: [
        { categoryId: SCIENCE.id, name: 'Science', count: 2 },
        { categoryId: FICTION.id, name: 'Fiction', count: 1 },
        { categoryId: HISTORY.id, name: 'History', count: 1 },
        { categoryId: null, name: null, count: 1 },
      ],
      finishedByYear: [],
    });
    expect(findByIds).toHaveBeenCalledTimes(1);
    expect(sum(Object.values(stats.byStatus))).toBe(stats.total);
    expect(sum(stats.byCategory.map((c) => c.count))).toBe(stats.total);
  });

  it('kategori yang terhapus setelah GROUP BY digabung ke "tanpa kategori"', async () => {
    const { service } = setup(
      [
        row('WANT_TO_READ', 'cat-deleted', 2),
        row('READING', null, 1),
        row('COMPLETED', SCIENCE.id, 1),
      ],
      [SCIENCE],
    );

    const stats = await service.getStats(USER_ID);

    expect(stats.total).toBe(4);
    expect(stats.byCategory).toEqual([
      { categoryId: null, name: null, count: 3 },
      { categoryId: SCIENCE.id, name: 'Science', count: 1 },
    ]);
    for (const entry of stats.byCategory) {
      expect(entry.categoryId === null).toBe(entry.name === null);
    }
  });

  it('tanpa kategori diurutkan terakhir hanya bila jumlahnya sama', async () => {
    const { service } = setup(
      [row('READING', null, 3), row('READING', SCIENCE.id, 1)],
      [SCIENCE],
    );

    const stats = await service.getStats(USER_ID);

    expect(stats.byCategory.map((c) => c.categoryId)).toEqual([
      null,
      SCIENCE.id,
    ]);
  });

  it('finishedByYear: buku selesai per tahun, tahun terbaru dulu, tanpa buku yang tanggalnya kosong', async () => {
    const { service } = setup([
      row('COMPLETED', null, 2, '2025-12-31'),
      row('COMPLETED', null, 1, '2026-01-01'),
      row('COMPLETED', null, 1, '2026-12-31'),
      row('COMPLETED', null, 4),
      row('READING', null, 1),
    ]);

    const stats = await service.getStats(USER_ID);

    expect(stats.finishedByYear).toEqual([
      { year: 2026, count: 2 },
      { year: 2025, count: 2 },
    ]);
    expect(stats.byStatus.COMPLETED).toBe(8);
    expect(stats.total).toBe(9);
  });

  it('user tanpa buku: semua nol dan tidak mencari nama kategori', async () => {
    const { service, findByIds } = setup([]);

    await expect(service.getStats(USER_ID)).resolves.toEqual({
      total: 0,
      byStatus: { WANT_TO_READ: 0, READING: 0, COMPLETED: 0 },
      byCategory: [],
      finishedByYear: [],
    });
    expect(findByIds).not.toHaveBeenCalled();
  });
});

describe('BooksService.update dan remove', () => {
  const BOOK_ID = 'book-1';
  const NOT_FOUND = new NotFoundException('Buku tidak ditemukan');

  const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError(`Prisma error ${code}`, {
      code,
      clientVersion: 'test',
    });

  function setupWrites() {
    const update = vi.fn();
    const remove = vi.fn();
    const findFirst = vi.fn().mockResolvedValue({
      id: BOOK_ID,
      status: 'COMPLETED',
      startedOn: new Date('2026-01-03'),
      finishedOn: new Date('2026-01-17'),
    });
    const ensureExists = vi.fn().mockResolvedValue(undefined);
    const prisma = { book: { findFirst, update, delete: remove } };
    const service = new BooksService(
      prisma as never,
      { ensureExists } as never,
    );
    return { service, findFirst, update, remove, ensureExists };
  }

  it('update selalu dibatasi id DAN userId dari token', async () => {
    const { service, findFirst, update } = setupWrites();
    update.mockResolvedValue({ id: BOOK_ID });

    await service.update(USER_ID, BOOK_ID, { status: 'READING' });

    const where = { id: BOOK_ID, userId: USER_ID };
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where }));
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        where,
        data: {
          status: 'READING',
          startedOn: new Date('2026-01-03'),
          finishedOn: null,
        },
      }),
    );
  });

  it('update tanpa status dan tanggal tidak menulis ulang tanggal yang mungkin baru diubah permintaan lain', async () => {
    const { service, findFirst, update } = setupWrites();
    update.mockResolvedValue({ id: BOOK_ID });

    await service.update(USER_ID, BOOK_ID, { title: 'Baru' });

    expect(findFirst).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { title: 'Baru' } }),
    );
  });

  it('update: P2025 (tidak ada / milik user lain) → 404', async () => {
    const { service, update } = setupWrites();
    update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.update(USER_ID, BOOK_ID, { title: 'Baru' }),
    ).rejects.toThrow(NOT_FOUND);
  });

  it('update: body kosong → 400 tanpa menyentuh database', async () => {
    const { service, update } = setupWrites();

    await expect(service.update(USER_ID, BOOK_ID, {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(update).not.toHaveBeenCalled();
  });

  it('update: categoryId divalidasi lewat CategoriesService, null tidak', async () => {
    const { service, update, ensureExists } = setupWrites();
    update.mockResolvedValue({ id: BOOK_ID });

    await service.update(USER_ID, BOOK_ID, { categoryId: 'cat-1' });
    await service.update(USER_ID, BOOK_ID, { categoryId: null });

    expect(ensureExists).toHaveBeenCalledTimes(1);
    expect(ensureExists).toHaveBeenCalledWith('cat-1');
  });

  it('remove: berhasil → pesan dan id, dibatasi userId', async () => {
    const { service, remove } = setupWrites();
    remove.mockResolvedValue({ id: BOOK_ID });

    await expect(service.remove(USER_ID, BOOK_ID)).resolves.toEqual({
      message: 'Buku berhasil dihapus',
      id: BOOK_ID,
    });
    expect(remove).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: BOOK_ID, userId: USER_ID } }),
    );
  });

  it('remove: P2025 → 404', async () => {
    const { service, remove } = setupWrites();
    remove.mockRejectedValue(prismaError('P2025'));

    await expect(service.remove(USER_ID, BOOK_ID)).rejects.toThrow(NOT_FOUND);
  });

  it('error database lain diteruskan apa adanya (ditangani filter global)', async () => {
    const { service, remove } = setupWrites();
    const error = prismaError('P2003');
    remove.mockRejectedValue(error);

    await expect(service.remove(USER_ID, BOOK_ID)).rejects.toBe(error);
  });
});

describe('BooksService.updateMany dan removeMany', () => {
  const IDS = ['book-1', 'book-2'];
  const SELECTED = { userId: USER_ID, id: { in: IDS } };

  function setupBulk() {
    const updateMany = vi.fn().mockResolvedValue({ count: 2 });
    const deleteMany = vi.fn().mockResolvedValue({ count: 2 });
    const ensureExists = vi.fn().mockResolvedValue(undefined);
    const service = new BooksService(
      { book: { updateMany, deleteMany } } as never,
      { ensureExists } as never,
    );
    return { service, updateMany, deleteMany, ensureExists };
  }

  it('updateMany: satu perintah untuk semua buku yang dipilih, dibatasi userId dari token', async () => {
    const { service, updateMany } = setupBulk();

    await expect(
      service.updateMany(USER_ID, {
        ids: IDS,
        status: 'COMPLETED',
        categoryId: 'cat-1',
      }),
    ).resolves.toEqual({ message: 'Buku berhasil diubah', updated: 2 });

    expect(updateMany).toHaveBeenCalledTimes(1);
    expect(updateMany).toHaveBeenCalledWith({
      where: SELECTED,
      data: { status: 'COMPLETED', categoryId: 'cat-1' },
    });
  });

  it('updateMany: status baru ikut menghapus tanggal yang tidak berlaku lagi', async () => {
    const { service, updateMany } = setupBulk();

    await service.updateMany(USER_ID, { ids: IDS, status: 'WANT_TO_READ' });

    expect(updateMany).toHaveBeenCalledWith({
      where: SELECTED,
      data: { status: 'WANT_TO_READ', startedOn: null, finishedOn: null },
    });
  });

  it('updateMany: hanya kategori → status dan tanggal tidak ikut ditulis', async () => {
    const { service, updateMany } = setupBulk();

    await service.updateMany(USER_ID, { ids: IDS, categoryId: null });

    expect(updateMany).toHaveBeenCalledWith({
      where: SELECTED,
      data: { categoryId: null },
    });
  });

  it('updateMany: categoryId divalidasi lewat CategoriesService sebelum ada buku yang diubah', async () => {
    const { service, updateMany, ensureExists } = setupBulk();
    ensureExists.mockRejectedValue(
      new BadRequestException('Kategori tidak ditemukan'),
    );

    await expect(
      service.updateMany(USER_ID, { ids: IDS, categoryId: 'cat-1' }),
    ).rejects.toThrow('Kategori tidak ditemukan');
    expect(ensureExists).toHaveBeenCalledWith('cat-1');
    expect(updateMany).not.toHaveBeenCalled();
  });

  it('updateMany: tanpa status dan kategori → 400 tanpa menyentuh database', async () => {
    const { service, updateMany } = setupBulk();

    await expect(service.updateMany(USER_ID, { ids: IDS })).rejects.toThrow(
      new BadRequestException('Tidak ada data yang diubah'),
    );
    expect(updateMany).not.toHaveBeenCalled();
  });

  it('removeMany: satu perintah untuk semua buku yang dipilih, dibatasi userId dari token', async () => {
    const { service, deleteMany } = setupBulk();

    await expect(service.removeMany(USER_ID, IDS)).resolves.toEqual({
      message: 'Buku berhasil dihapus',
      deleted: 2,
    });

    expect(deleteMany).toHaveBeenCalledTimes(1);
    expect(deleteMany).toHaveBeenCalledWith({ where: SELECTED });
  });
});
