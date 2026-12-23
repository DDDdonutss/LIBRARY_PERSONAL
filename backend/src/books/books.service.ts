import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { BookStatus } from '../generated/prisma/enums.js';
import { CategoriesService } from '../categories/categories.service.js';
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
import { CreateBookDto } from './dto/create-book.dto.js';
import { type BookSort, QueryBooksDto } from './dto/query-books.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

const bookSelect = {
  id: true,
  title: true,
  author: true,
  status: true,
  categoryId: true,
  category: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BookSelect;

const BOOK_ORDER: Record<BookSort, Prisma.BookOrderByWithRelationInput[]> = {
  newest: [{ createdAt: 'desc' }, { id: 'asc' }],
  title: [{ title: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
  author: [{ author: 'asc' }, { title: 'asc' }, { id: 'asc' }],
};

const BOOK_NOT_FOUND_MESSAGE = 'Buku tidak ditemukan';
const NOTHING_TO_UPDATE_MESSAGE = 'Tidak ada data yang diubah';
const IMPORT_DONE_MESSAGE = 'Impor selesai';

export interface ImportResult {
  message: string;
  imported: number;
  skipped: number;
}

const categoryNameCollator = new Intl.Collator('en');

export type CategoryStat =
  | { categoryId: string; name: string; count: number }
  | { categoryId: null; name: null; count: number };

export interface BookStats {
  total: number;
  byStatus: Record<BookStatus, number>;
  byCategory: CategoryStat[];
}

@Injectable()
export class BooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(userId: string, dto: CreateBookDto) {
    if (dto.categoryId) {
      await this.categoriesService.ensureExists(dto.categoryId);
    }

    return this.prisma.book.create({
      data: {
        title: dto.title,
        author: dto.author,
        status: dto.status,
        categoryId: dto.categoryId ?? null,
        userId,
      },
      select: bookSelect,
    });
  }

  async findAll(userId: string, query: QueryBooksDto) {
    const { page, limit, search, status, categoryId, sort } = query;

    const where: Prisma.BookWhereInput = {
      userId,
      ...(search && { OR: matchTitleOrAuthor(search) }),
      ...(status && { status }),
      ...(categoryId && { categoryId }),
    };

    const [data, total] = await this.prisma.$transaction([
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
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getStats(userId: string): Promise<BookStats> {
    const rows = await this.prisma.book.groupBy({
      by: ['status', 'categoryId'],
      where: { userId },
      _count: { _all: true },
    });

    let total = 0;
    const byStatus = createEmptyStatusCounts();
    const countByCategoryId = new Map<string | null, number>();

    for (const row of rows) {
      const count = row._count._all;
      total += count;
      byStatus[row.status] += count;
      countByCategoryId.set(
        row.categoryId,
        (countByCategoryId.get(row.categoryId) ?? 0) + count,
      );
    }

    const byCategory = await this.toCategoryStats(countByCategoryId);
    return { total, byStatus, byCategory };
  }

  async exportCsv(userId: string): Promise<string> {
    const books = await this.prisma.book.findMany({
      where: { userId },
      select: {
        title: true,
        author: true,
        status: true,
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

    return book;
  }

  async update(userId: string, id: string, dto: UpdateBookDto) {
    const data = toUpdateData(dto);

    if (Object.keys(data).length === 0) {
      throw new BadRequestException(NOTHING_TO_UPDATE_MESSAGE);
    }

    if (dto.categoryId) {
      await this.categoriesService.ensureExists(dto.categoryId);
    }

    try {
      return await this.prisma.book.update({
        where: { id, userId },
        data,
        select: bookSelect,
      });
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

    return { message: 'Buku berhasil dihapus', id };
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
    userId,
    createdAt: new Date(importStartedAt + position),
  }));
}

function createEmptyStatusCounts(): Record<BookStatus, number> {
  return Object.fromEntries(
    Object.values(BookStatus).map((status) => [status, 0]),
  ) as Record<BookStatus, number>;
}

function toUpdateData(dto: UpdateBookDto): Prisma.BookUncheckedUpdateInput {
  const data: Prisma.BookUncheckedUpdateInput = {};
  if (dto.title !== undefined) data.title = dto.title;
  if (dto.author !== undefined) data.author = dto.author;
  if (dto.status !== undefined) data.status = dto.status;
  if (dto.categoryId !== undefined) data.categoryId = dto.categoryId;
  return data;
}

function compareCategoryStats(a: CategoryStat, b: CategoryStat): number {
  if (a.count !== b.count) return b.count - a.count;
  if (a.categoryId === null || b.categoryId === null) {
    return Number(a.categoryId === null) - Number(b.categoryId === null);
  }
  return categoryNameCollator.compare(a.name, b.name);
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
