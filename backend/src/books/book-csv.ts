import { maxLength } from 'class-validator';
import { toDateOnly } from '../common/dates/date-only.js';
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
import { createDateReader } from './csv/csv-date.js';
import {
  changeProgress,
  findProgressProblems,
  NOT_STARTED,
  type ReadingProgress,
} from './reading-progress.js';

export const MAX_IMPORTED_BOOKS = 500;
const MAX_REPORTED_ERRORS = 10;
const LINE_BREAK = '\r\n';
const FIRST_DATA_ROW_NUMBER = 2;

const EXPORT_COLUMNS = [
  'Judul',
  'Penulis',
  'Status',
  'Kategori',
  'Tanggal mulai',
  'Tanggal selesai',
  'Ditambahkan',
  'Terakhir diubah',
];

const COLUMN_ALIASES = {
  title: ['judul', 'title'],
  author: ['penulis', 'author'],
  status: ['status'],
  category: ['kategori', 'category'],
  startedOn: ['tanggal mulai', 'start date'],
  finishedOn: ['tanggal selesai', 'finish date'],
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
  startedOn: Date | null;
  finishedOn: Date | null;
  category: { name: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookIdentity {
  title: string;
  author: string;
}

export interface ImportedBook extends BookIdentity, ReadingProgress {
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
  startedOn?: number;
  finishedOn?: number;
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

  const reader = createBookReader(records, columns, categories);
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

export function withoutDuplicates<Book extends BookIdentity>(
  books: Book[],
  existing: BookIdentity[],
): Book[] {
  const seen = new Set(existing.map(identityKey));
  const unique: Book[] = [];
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
    book.startedOn ? toDateOnly(book.startedOn) : '',
    book.finishedOn ? toDateOnly(book.finishedOn) : '',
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
    startedOn: indexOf(COLUMN_ALIASES.startedOn),
    finishedOn: indexOf(COLUMN_ALIASES.finishedOn),
  };
}

function createBookReader(
  records: CsvRecord[],
  columns: Columns,
  categories: CategoryOption[],
) {
  const categoryIdByName = new Map(
    categories.map((category) => [category.name.toLowerCase(), category.id]),
  );
  const categoryChoices = listChoices(
    categories.map((category) => category.name).sort(),
  );
  const readProgress = createProgressReader(records, columns);

  return ({
    cells,
    rowNumber,
  }: CsvRecord):
    { ok: true; book: ImportedBook } | { ok: false; errors: string[] } => {
    const title = unprotectFormula(cellAt(cells, columns.title));
    const author = unprotectFormula(cellAt(cells, columns.author));
    const { progress, progressProblems } = readProgress(cells);
    const categoryText = cellAt(cells, columns.category);
    const categoryId = categoryIdByName.get(categoryText.toLowerCase());

    const problems = [
      ...checkText(title, 'Judul', MAX_TITLE_LENGTH),
      ...checkText(author, 'Penulis', MAX_AUTHOR_LENGTH),
      ...progressProblems,
    ];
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
      book: { title, author, ...progress, categoryId: categoryId ?? null },
    };
  };
}

function createProgressReader(records: CsvRecord[], columns: Columns) {
  const statusChoices = listChoices(Object.values(STATUS_LABELS));
  const findPossibleDates = createDateReader(
    records.flatMap(({ cells }) => [
      cellAt(cells, columns.startedOn),
      cellAt(cells, columns.finishedOn),
    ]),
  );

  return (cells: string[]) => {
    const statusText = cellAt(cells, columns.status);
    const startText = cellAt(cells, columns.startedOn);
    const finishText = cellAt(cells, columns.finishedOn);
    const status = STATUS_BY_NAME.get(statusText.toLowerCase());
    const startDates = findPossibleDates(startText);
    const finishDates = findPossibleDates(finishText);

    const readingProblems = [
      ...checkDate(startText, 'Tanggal mulai', startDates),
      ...checkDate(finishText, 'Tanggal selesai', finishDates),
    ];
    if (statusText && !status) {
      readingProblems.unshift(
        `Status "${statusText}" tidak dikenal (pilih ${statusChoices})`,
      );
    }

    const progress = changeProgress(NOT_STARTED, {
      status,
      startedOn: startDates.at(0),
      finishedOn: finishDates.at(0),
    });
    return {
      progress,
      progressProblems:
        readingProblems.length > 0
          ? readingProblems
          : findProgressProblems(progress),
    };
  };
}

function cellAt(cells: string[], index?: number): string {
  return index === undefined ? '' : (cells[index] ?? '').trim();
}

function checkDate(
  text: string,
  label: string,
  possibleDates: string[],
): string[] {
  if (text === '' || possibleDates.length === 1) {
    return [];
  }
  return possibleDates.length === 0
    ? [
        `${label} "${text}" tidak dikenal (tulis TTTT-BB-HH, misalnya 2026-01-17)`,
      ]
    : [
        `${label} "${text}" bisa berarti ${possibleDates.join(' atau ')} (tulis TTTT-BB-HH)`,
      ];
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
