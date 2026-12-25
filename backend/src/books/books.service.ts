import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { BookStatus } from '../generated/prisma/enums.js';
import { CategoriesService } from '../categories/categories.service.js';
import { fromDateOnly, toDateOnly } from '../common/dates/date-only.js';
import {
  hasPrismaErrorCode,
  PrismaErrorCode,
} from '../prisma/prisma-errors.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  booksToCsv,
  type ImportedBook,
  parseBooksCsv,
  withoutDuplicates,
} from './book-csv.js';
import { BulkUpdateBooksDto } from './dto/bulk-update-books.dto.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { OptionalBookFieldsDto } from './dto/optional-book-fields.dto.js';
import {
  type BookSort,
  QueryBooksDto,
  WITHOUT_CATEGORY,
} from './dto/query-books.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import {
  changeProgress,
  datesClearedBy,
  findProgressProblems,
  NOT_STARTED,
  type ReadingProgress,
} from './reading-progress.js';

const bookSelect = {
  id: true,
  title: true,
  author: true,
  status: true,
  startedOn: true,
  finishedOn: true,
  rating: true,
  notes: true,
  publishedYear: true,
  pageCount: true,
  isbn: true,
  categoryId: true,
  category: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BookSelect;

type BookRecord = Prisma.BookGetPayload<{ select: typeof bookSelect }>;

const BOOK_ORDER: Record<BookSort, Prisma.BookOrderByWithRelationInput[]> = {
  newest: [{ createdAt: 'desc' }, { id: 'asc' }],
  title: [{ title: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
  author: [{ author: 'asc' }, { title: 'asc' }, { id: 'asc' }],
  finished: [
    { finishedOn: { sort: 'desc', nulls: 'last' } },
    { createdAt: 'desc' },
    { id: 'asc' },
  ],
  rating: [
    { rating: { sort: 'desc', nulls: 'last' } },
    { createdAt: 'desc' },
    { id: 'asc' },
  ],
};

const BOOK_NOT_FOUND_MESSAGE = 'Buku tidak ditemukan';
const NOTHING_TO_UPDATE_MESSAGE = 'Tidak ada data yang diubah';
const BOOKS_UPDATED_MESSAGE = 'Buku berhasil diubah';
const BOOKS_DELETED_MESSAGE = 'Buku berhasil dihapus';
const IMPORT_DONE_MESSAGE = 'Impor selesai';

export interface ImportResult {
  message: string;
  imported: number;
  skipped: number;
}

export interface BulkUpdateResult {
  message: string;
  updated: number;
}

export interface BulkDeleteResult {
  message: string;
  deleted: number;
}

const categoryNameCollator = new Intl.Collator('en');

export type CategoryStat =
  | { categoryId: string; name: string; count: number }
  | { categoryId: null; name: null; count: number };

export interface YearStat {
  year: number;
  count: number;
}

export interface BookStats {
  total: number;
  byStatus: Record<BookStatus, number>;
  byCategory: CategoryStat[];
  finishedByYear: YearStat[];
}

@Injectable()
export class BooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(userId: string, dto: CreateBookDto) {
    const progress = progressAfter(NOT_STARTED, dto);
    if (dto.categoryId) {
      await this.categoriesService.ensureExists(dto.categoryId);
    }

    const book = await this.prisma.book.create({
      data: {
        title: dto.title,
        author: dto.author,
        ...toProgressData(progress),
        ...toDetailsData(dto),
        categoryId: dto.categoryId ?? null,
        userId,
      },
      select: bookSelect,
    });
    return toBook(book);
  }

  async findAll(userId: string, query: QueryBooksDto) {
    const { page, limit, sort } = query;
    const where = matchQuery(userId, query);

    const [books, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        select: bookSelect,
        orderBy: BOOK_ORDER[sort],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: books.map(toBook),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getStats(userId: string): Promise<BookStats> {
    const rows = await this.prisma.book.groupBy({
      by: ['status', 'categoryId', 'finishedOn'],
      where: { userId },
      _count: { _all: true },
    });

    let total = 0;
    const byStatus = createEmptyStatusCounts();
    const countByCategoryId = new Map<string | null, number>();
    const countByFinishedYear = new Map<number, number>();

    for (const row of rows) {
      const count = row._count._all;
      total += count;
      byStatus[row.status] += count;
      addCount(countByCategoryId, row.categoryId, count);
      if (row.finishedOn) {
        addCount(countByFinishedYear, row.finishedOn.getUTCFullYear(), count);
      }
    }

    return {
      total,
      byStatus,
      byCategory: await this.toCategoryStats(countByCategoryId),
      finishedByYear: toYearStats(countByFinishedYear),
    };
  }

  async exportCsv(userId: string): Promise<string> {
    const books = await this.prisma.book.findMany({
      where: { userId },
      select: {
        title: true,
        author: true,
        status: true,
        startedOn: true,
        finishedOn: true,
        rating: true,
        notes: true,
        publishedYear: true,
        pageCount: true,
        isbn: true,
        category: { select: { name: true } },
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return booksToCsv(books);
  }

  async importCsv(userId: string, csv: string): Promise<ImportResult> {
    const parsed = parseBooksCsv(csv, await this.categoriesService.findAll());
    if (!parsed.ok) {
      throw new BadRequestException(parsed.errors);
    }

    const existing = await this.prisma.book.findMany({
      where: { userId },
      select: { title: true, author: true },
    });
    const newBooks = withoutDuplicates(parsed.books, existing);
    if (newBooks.length > 0) {
      await this.prisma.book.createMany({
        data: inFileOrder(newBooks, userId),
      });
    }

    return {
      message: IMPORT_DONE_MESSAGE,
      imported: newBooks.length,
      skipped: parsed.books.length - newBooks.length,
    };
  }

  async findOne(userId: string, id: string) {
    const book = await this.prisma.book.findFirst({
      where: { id, userId },
      select: bookSelect,
    });

    if (!book) {
      throw new NotFoundException(BOOK_NOT_FOUND_MESSAGE);
    }

    return toBook(book);
  }

  async update(userId: string, id: string, dto: UpdateBookDto) {
    if (Object.values(dto).every((value) => value === undefined)) {
      throw new BadRequestException(NOTHING_TO_UPDATE_MESSAGE);
    }

    const { title, author, categoryId } = dto;
    if (categoryId) {
      await this.categoriesService.ensureExists(categoryId);
    }
    const progress = changesProgress(dto)
      ? toProgressData(progressAfter(await this.findOne(userId, id), dto))
      : {};

    try {
      const book = await this.prisma.book.update({
        where: { id, userId },
        data: { title, author, categoryId, ...toDetailsData(dto), ...progress },
        select: bookSelect,
      });
      return toBook(book);
    } catch (error) {
      throw toBookNotFoundIfMissing(error);
    }
  }

  async remove(userId: string, id: string) {
    try {
      await this.prisma.book.delete({
        where: { id, userId },
        select: { id: true },
      });
    } catch (error) {
      throw toBookNotFoundIfMissing(error);
    }

    return { message: BOOKS_DELETED_MESSAGE, id };
  }

  async updateMany(
    userId: string,
    { ids, status, categoryId }: BulkUpdateBooksDto,
  ): Promise<BulkUpdateResult> {
    if (status === undefined && categoryId === undefined) {
      throw new BadRequestException(NOTHING_TO_UPDATE_MESSAGE);
    }
    if (categoryId) {
      await this.categoriesService.ensureExists(categoryId);
    }

    const { count } = await this.prisma.book.updateMany({
      where: ownedBy(userId, ids),
      data: { status, categoryId, ...(status && datesClearedBy(status)) },
    });
    return { message: BOOKS_UPDATED_MESSAGE, updated: count };
  }

  async removeMany(userId: string, ids: string[]): Promise<BulkDeleteResult> {
    const { count } = await this.prisma.book.deleteMany({
      where: ownedBy(userId, ids),
    });
    return { message: BOOKS_DELETED_MESSAGE, deleted: count };
  }

  private async toCategoryStats(
    countByCategoryId: Map<string | null, number>,
  ): Promise<CategoryStat[]> {
    const nameById = await this.findCategoryNames(countByCategoryId.keys());
    const stats: CategoryStat[] = [];
    let uncategorizedCount = 0;

    for (const [categoryId, count] of countByCategoryId) {
      const name = categoryId === null ? undefined : nameById.get(categoryId);
      if (categoryId !== null && name !== undefined) {
        stats.push({ categoryId, name, count });
      } else {
        uncategorizedCount += count;
      }
    }

    if (uncategorizedCount > 0) {
      stats.push({ categoryId: null, name: null, count: uncategorizedCount });
    }

    return stats.sort(compareCategoryStats);
  }

  private async findCategoryNames(
    categoryIds: Iterable<string | null>,
  ): Promise<Map<string, string>> {
    const ids = [...categoryIds].filter((id): id is string => id !== null);
    if (ids.length === 0) {
      return new Map();
    }

    const categories = await this.categoriesService.findByIds(ids);
    return new Map(categories.map((category) => [category.id, category.name]));
  }
}

function inFileOrder(
  books: ImportedBook[],
  userId: string,
): Prisma.BookCreateManyInput[] {
  const importStartedAt = Date.now();
  return books.map((book, position) => ({
    ...book,
    ...toProgressData(book),
    userId,
    createdAt: new Date(importStartedAt + position),
  }));
}

function createEmptyStatusCounts(): Record<BookStatus, number> {
  return Object.fromEntries(
    Object.values(BookStatus).map((status) => [status, 0]),
  ) as Record<BookStatus, number>;
}

function toBook(record: BookRecord) {
  return {
    ...record,
    startedOn: record.startedOn && toDateOnly(record.startedOn),
    finishedOn: record.finishedOn && toDateOnly(record.finishedOn),
  };
}

function toProgressData({ status, startedOn, finishedOn }: ReadingProgress) {
  return {
    status,
    startedOn: startedOn ? fromDateOnly(startedOn) : null,
    finishedOn: finishedOn ? fromDateOnly(finishedOn) : null,
  };
}

function toDetailsData({
  rating,
  notes,
  publishedYear,
  pageCount,
  isbn,
}: OptionalBookFieldsDto) {
  return { rating, notes, publishedYear, pageCount, isbn };
}

function changesProgress(dto: UpdateBookDto): boolean {
  return [dto.status, dto.startedOn, dto.finishedOn].some(
    (value) => value !== undefined,
  );
}

function progressAfter(
  current: ReadingProgress,
  change: Partial<ReadingProgress>,
): ReadingProgress {
  const progress = changeProgress(current, change);
  const problems = findProgressProblems(progress);
  if (problems.length > 0) {
    throw new BadRequestException(problems);
  }
  return progress;
}

function ownedBy(userId: string, ids: string[]): Prisma.BookWhereInput {
  return { userId, id: { in: ids } };
}

function withinYear(year: number): Prisma.DateTimeNullableFilter {
  return {
    gte: fromDateOnly(`${year}-01-01`),
    lte: fromDateOnly(`${year}-12-31`),
  };
}

function addCount<Key>(counts: Map<Key, number>, key: Key, count: number) {
  counts.set(key, (counts.get(key) ?? 0) + count);
}

function toYearStats(countByYear: Map<number, number>): YearStat[] {
  return [...countByYear]
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);
}

function compareCategoryStats(a: CategoryStat, b: CategoryStat): number {
  if (a.count !== b.count) return b.count - a.count;
  if (a.categoryId === null || b.categoryId === null) {
    return Number(a.categoryId === null) - Number(b.categoryId === null);
  }
  return categoryNameCollator.compare(a.name, b.name);
}

function matchQuery(
  userId: string,
  { search, title, author, status, categoryId, finishedYear }: QueryBooksDto,
): Prisma.BookWhereInput {
  return {
    userId,
    ...(search && { OR: matchTitleOrAuthor(search) }),
    ...(title && { title: sameText(title) }),
    ...(author && { author: sameText(author) }),
    ...(status && { status }),
    ...(categoryId && {
      categoryId: categoryId === WITHOUT_CATEGORY ? null : categoryId,
    }),
    ...(finishedYear && { finishedOn: withinYear(finishedYear) }),
  };
}

function sameText(text: string): Prisma.StringFilter {
  return {
    equals: escapeLikePattern(text),
    mode: Prisma.QueryMode.insensitive,
  };
}

function matchTitleOrAuthor(search: string): Prisma.BookWhereInput[] {
  const containsText = {
    contains: escapeLikePattern(search),
    mode: Prisma.QueryMode.insensitive,
  };
  return [{ title: containsText }, { author: containsText }];
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

function toBookNotFoundIfMissing(error: unknown): unknown {
  return hasPrismaErrorCode(error, PrismaErrorCode.RecordNotFound)
    ? new NotFoundException(BOOK_NOT_FOUND_MESSAGE)
    : error;
}
