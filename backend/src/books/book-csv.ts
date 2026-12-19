import { maxLength } from 'class-validator';
import { BookStatus } from '../generated/prisma/enums.js';
import { MAX_AUTHOR_LENGTH, MAX_TITLE_LENGTH } from './book-limits.js';
import {
  BYTE_ORDER_MARK,
  CsvSyntaxError,
  parseCsv,
  protectFormula,
  toCsvRow,
  unprotectFormula,
} from './csv/csv.js';

export const MAX_IMPORTED_BOOKS = 500;
const MAX_REPORTED_ERRORS = 10;
const LINE_BREAK = '\r\n';
const FIRST_DATA_ROW_NUMBER = 2;

const EXPORT_COLUMNS = [
  'Judul',
  'Penulis',
  'Status',
  'Kategori',
  'Ditambahkan',
  'Terakhir diubah',
];

const COLUMN_ALIASES = {
  title: ['judul', 'title'],
  author: ['penulis', 'author'],
  status: ['status'],
  category: ['kategori', 'category'],
};

const STATUS_LABELS: Record<BookStatus, string> = {
  WANT_TO_READ: 'Ingin dibaca',
  READING: 'Sedang dibaca',
  COMPLETED: 'Selesai dibaca',
};

const STATUS_BY_NAME = new Map<string, BookStatus>(
  Object.values(BookStatus).flatMap((status) => [
    [status.toLowerCase(), status],
    [STATUS_LABELS[status].toLowerCase(), status],
  ]),
);

export interface ExportedBook {
  title: string;
  author: string;
  status: BookStatus;
  category: { name: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookIdentity {
  title: string;
  author: string;
}

export interface ImportedBook extends BookIdentity {
  status?: BookStatus;
  categoryId: string | null;
}

export interface CategoryOption {
  id: string;
  name: string;
}

export type BooksCsvParseResult =
  { ok: true; books: ImportedBook[] } | { ok: false; errors: string[] };

interface Columns {
  title: number;
  author: number;
  status?: number;
  category?: number;
}

interface CsvRecord {
  cells: string[];
  rowNumber: number;
}

export function booksToCsv(books: ExportedBook[]): string {
  const rows = [EXPORT_COLUMNS, ...books.map(toExportFields)];
  return BYTE_ORDER_MARK + rows.map(toCsvRow).join(LINE_BREAK) + LINE_BREAK;
}

export function parseBooksCsv(
  csv: string,
  categories: CategoryOption[],
): BooksCsvParseResult {
  const rows = readRows(csv);
  if (!rows) {
    return failure('File CSV tidak valid: tanda kutip tidak ditutup');
  }

  const [header = [], ...dataRows] = rows;
  const columns = findColumns(header);
  if (!columns) {
    return failure('Kolom "Judul" dan "Penulis" wajib ada di baris pertama');
  }

  const records = dataRows
    .map((cells, index) => ({
      cells,
      rowNumber: index + FIRST_DATA_ROW_NUMBER,
    }))
    .filter(({ cells }) => cells.some((cell) => cell.trim() !== ''));
  if (records.length === 0) {
    return failure('File CSV tidak berisi buku');
  }
  if (records.length > MAX_IMPORTED_BOOKS) {
    return failure(`File CSV berisi lebih dari ${MAX_IMPORTED_BOOKS} buku`);
  }

  const reader = createBookReader(columns, categories);
  const books: ImportedBook[] = [];
  const errors: string[] = [];
  for (const record of records) {
    const result = reader(record);
    if (result.ok) {
      books.push(result.book);
    } else {
      errors.push(...result.errors);
    }
  }

  return errors.length > 0
    ? { ok: false, errors: summarizeErrors(errors) }
    : { ok: true, books };
}

export function withoutDuplicates(
  books: ImportedBook[],
  existing: BookIdentity[],
): ImportedBook[] {
  const seen = new Set(existing.map(identityKey));
  const unique: ImportedBook[] = [];
  for (const book of books) {
    const key = identityKey(book);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(book);
    }
  }
  return unique;
}

function toExportFields(book: ExportedBook): string[] {
  return [
    protectFormula(book.title),
    protectFormula(book.author),
    STATUS_LABELS[book.status],
    book.category?.name ?? '',
    book.createdAt.toISOString(),
    book.updatedAt.toISOString(),
  ];
}

function readRows(csv: string): string[][] | null {
  try {
    return parseCsv(csv);
  } catch (error) {
    if (error instanceof CsvSyntaxError) {
      return null;
    }
    throw error;
  }
}

function findColumns(header: string[]): Columns | null {
  const names = header.map((name) => name.trim().toLowerCase());
  const indexOf = (aliases: string[]) => {
    const index = names.findIndex((name) => aliases.includes(name));
    return index === -1 ? undefined : index;
  };

  const title = indexOf(COLUMN_ALIASES.title);
  const author = indexOf(COLUMN_ALIASES.author);
  if (title === undefined || author === undefined) {
    return null;
  }

  return {
    title,
    author,
    status: indexOf(COLUMN_ALIASES.status),
    category: indexOf(COLUMN_ALIASES.category),
  };
}

function createBookReader(columns: Columns, categories: CategoryOption[]) {
  const categoryIdByName = new Map(
    categories.map((category) => [category.name.toLowerCase(), category.id]),
  );
  const categoryChoices = listChoices(
    categories.map((category) => category.name).sort(),
  );
  const statusChoices = listChoices(Object.values(STATUS_LABELS));

  return ({
    cells,
    rowNumber,
  }: CsvRecord):
    { ok: true; book: ImportedBook } | { ok: false; errors: string[] } => {
    const cellAt = (index?: number) =>
      index === undefined ? '' : (cells[index] ?? '').trim();
    const title = unprotectFormula(cellAt(columns.title));
    const author = unprotectFormula(cellAt(columns.author));
    const statusText = cellAt(columns.status);
    const categoryText = cellAt(columns.category);
    const status = STATUS_BY_NAME.get(statusText.toLowerCase());
    const categoryId = categoryIdByName.get(categoryText.toLowerCase());

    const problems = [
      ...checkText(title, 'Judul', MAX_TITLE_LENGTH),
      ...checkText(author, 'Penulis', MAX_AUTHOR_LENGTH),
    ];
    if (statusText && !status) {
      problems.push(
        `Status "${statusText}" tidak dikenal (pilih ${statusChoices})`,
      );
    }
    if (categoryText && !categoryId) {
      problems.push(
        `Kategori "${categoryText}" tidak dikenal (pilih ${categoryChoices})`,
      );
    }

    if (problems.length > 0) {
      return {
        ok: false,
        errors: problems.map((problem) => `Baris ${rowNumber}: ${problem}`),
      };
    }
    return {
      ok: true,
      book: { title, author, status, categoryId: categoryId ?? null },
    };
  };
}

function checkText(value: string, label: string, limit: number): string[] {
  if (value === '') {
    return [`${label} wajib diisi`];
  }
  if (!maxLength(value, limit)) {
    return [`${label} maksimal ${limit} karakter`];
  }
  return [];
}

function listChoices(items: string[]): string {
  if (items.length <= 2) {
    return items.join(' atau ');
  }
  return `${items.slice(0, -1).join(', ')}, atau ${items.at(-1)}`;
}

function summarizeErrors(errors: string[]): string[] {
  if (errors.length <= MAX_REPORTED_ERRORS) {
    return errors;
  }
  const hidden = errors.length - MAX_REPORTED_ERRORS;
  return [
    ...errors.slice(0, MAX_REPORTED_ERRORS),
    `…dan ${hidden} kesalahan lain`,
  ];
}

function identityKey({ title, author }: BookIdentity): string {
  return JSON.stringify([title.toLowerCase(), author.toLowerCase()]);
}

function failure(message: string): BooksCsvParseResult {
  return { ok: false, errors: [message] };
}
