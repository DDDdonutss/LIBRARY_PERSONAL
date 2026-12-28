import { maxLength } from 'class-validator';
import { toDateOnly } from '../common/dates/date-only.js';
import { trimText } from '../common/transforms/trim-string.js';
import { BookStatus } from '../generated/prisma/enums.js';
import {
  EARLIEST_PUBLISHED_YEAR,
  latestPublishedYear,
  MAX_AUTHOR_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_PAGE_COUNT,
  MAX_RATING,
  MAX_TITLE_LENGTH,
  MIN_PAGE_COUNT,
  MIN_RATING,
} from './book-limits.js';
import {
  BYTE_ORDER_MARK,
  CsvSyntaxError,
  parseCsv,
  protectFormula,
  toCsvRow,
  unprotectFormula,
} from './csv/csv.js';
import { createDateReader } from './csv/csv-date.js';
import { hyphenateIsbn, isIsbn, normalizeIsbn } from './isbn.js';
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
const NOT_IN_FILE = -1;
const WHOLE_NUMBER_PATTERN = /^\d+$/;

const EXPORT_COLUMNS = [
  'Judul',
  'Penulis',
  'Status',
  'Kategori',
  'Tanggal mulai',
  'Tanggal selesai',
  'Rating',
  'Tahun terbit',
  'Jumlah halaman',
  'ISBN',
  'Catatan',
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
  rating: ['rating'],
  publishedYear: ['tahun terbit', 'published year'],
  pageCount: ['jumlah halaman', 'page count'],
  isbn: ['isbn'],
  notes: ['catatan', 'notes'],
};

type ColumnName = keyof typeof COLUMN_ALIASES;
type Columns = Record<ColumnName, number>;
type Cells = Record<ColumnName, string>;

const COLUMN_NAMES = Object.keys(COLUMN_ALIASES) as ColumnName[];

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

interface BookDetails {
  rating: number | null;
  notes: string | null;
  publishedYear: number | null;
  pageCount: number | null;
  isbn: string | null;
}

export interface ExportedBook extends BookDetails {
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

export interface ImportedBook
  extends BookIdentity, ReadingProgress, BookDetails {
  categoryId: string | null;
}

export interface CategoryOption {
  id: string;
  name: string;
}

export type BooksCsvParseResult =
  { ok: true; books: ImportedBook[] } | { ok: false; errors: string[] };

interface CsvRecord {
  cells: Cells;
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
    .map((row, index) => ({ row, rowNumber: index + FIRST_DATA_ROW_NUMBER }))
    .filter(({ row }) => row.some((cell) => cell.trim() !== ''))
    .map(({ row, rowNumber }) => ({ cells: toCells(row, columns), rowNumber }));
  if (records.length === 0) {
    return failure('File CSV tidak berisi buku');
  }
  if (records.length > MAX_IMPORTED_BOOKS) {
    return failure(`File CSV berisi lebih dari ${MAX_IMPORTED_BOOKS} buku`);
  }

  const reader = createBookReader(records, categories);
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
    book.rating?.toString() ?? '',
    book.publishedYear?.toString() ?? '',
    book.pageCount?.toString() ?? '',
    book.isbn ? hyphenateIsbn(book.isbn) : '',
    protectFormula(book.notes ?? ''),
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
  const columns = Object.fromEntries(
    COLUMN_NAMES.map((column) => [
      column,
      names.findIndex((name) => COLUMN_ALIASES[column].includes(name)),
    ]),
  ) as Columns;

  const hasRequiredColumns =
    columns.title !== NOT_IN_FILE && columns.author !== NOT_IN_FILE;
  return hasRequiredColumns ? columns : null;
}

function toCells(row: string[], columns: Columns): Cells {
  return Object.fromEntries(
    COLUMN_NAMES.map((column) => [
      column,
      trimText(row[columns[column]] ?? ''),
    ]),
  ) as Cells;
}

function createBookReader(records: CsvRecord[], categories: CategoryOption[]) {
  const categoryIdByName = new Map(
    categories.map((category) => [category.name.toLowerCase(), category.id]),
  );
  const categoryChoices = listChoices(
    categories.map((category) => category.name).sort(),
  );
  const readProgress = createProgressReader(records);

  return ({
    cells,
    rowNumber,
  }: CsvRecord):
    { ok: true; book: ImportedBook } | { ok: false; errors: string[] } => {
    const title = unprotectFormula(cells.title);
    const author = unprotectFormula(cells.author);
    const { progress, progressProblems } = readProgress(cells);
    const { details, detailProblems } = readDetails(cells);
    const categoryId = categoryIdByName.get(cells.category.toLowerCase());

    const problems = [
      ...checkRequiredText(title, 'Judul', MAX_TITLE_LENGTH),
      ...checkRequiredText(author, 'Penulis', MAX_AUTHOR_LENGTH),
      ...progressProblems,
      ...detailProblems,
    ];
    if (cells.category && !categoryId) {
      problems.push(
        `Kategori "${cells.category}" tidak dikenal (pilih ${categoryChoices})`,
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
      book: {
        title,
        author,
        ...progress,
        ...details,
        categoryId: categoryId ?? null,
      },
    };
  };
}

function createProgressReader(records: CsvRecord[]) {
  const statusChoices = listChoices(Object.values(STATUS_LABELS));
  const findPossibleDates = createDateReader(
    records.flatMap(({ cells }) => [cells.startedOn, cells.finishedOn]),
  );

  return (cells: Cells) => {
    const status = STATUS_BY_NAME.get(cells.status.toLowerCase());
    const startDates = findPossibleDates(cells.startedOn);
    const finishDates = findPossibleDates(cells.finishedOn);

    const readingProblems = [
      ...checkDate(cells.startedOn, 'Tanggal mulai', startDates),
      ...checkDate(cells.finishedOn, 'Tanggal selesai', finishDates),
    ];
    if (cells.status && !status) {
      readingProblems.unshift(
        `Status "${cells.status}" tidak dikenal (pilih ${statusChoices})`,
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

function readDetails(cells: Cells): {
  details: BookDetails;
  detailProblems: string[];
} {
  const isbn = normalizeIsbn(cells.isbn);
  const notes = unprotectFormula(cells.notes);

  return {
    details: {
      rating: toNumber(cells.rating),
      notes: notes || null,
      publishedYear: toNumber(cells.publishedYear),
      pageCount: toNumber(cells.pageCount),
      isbn: isbn || null,
    },
    detailProblems: [
      ...checkNumber(cells.rating, 'Rating', MIN_RATING, MAX_RATING),
      ...checkNumber(
        cells.publishedYear,
        'Tahun terbit',
        EARLIEST_PUBLISHED_YEAR,
        latestPublishedYear(),
      ),
      ...checkNumber(
        cells.pageCount,
        'Jumlah halaman',
        MIN_PAGE_COUNT,
        MAX_PAGE_COUNT,
      ),
      ...checkIsbn(cells.isbn, isbn),
      ...checkLength(notes, 'Catatan', MAX_NOTES_LENGTH),
    ],
  };
}

function toNumber(text: string): number | null {
  return text === '' ? null : Number(text);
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

function checkNumber(
  text: string,
  label: string,
  min: number,
  max: number,
): string[] {
  const isInRange =
    WHOLE_NUMBER_PATTERN.test(text) &&
    Number(text) >= min &&
    Number(text) <= max;
  return text === '' || isInRange
    ? []
    : [`${label} "${text}" tidak valid (tulis angka ${min} sampai ${max})`];
}

function checkIsbn(text: string, isbn: string): string[] {
  return isbn === '' || isIsbn(isbn)
    ? []
    : [
        `ISBN "${text}" tidak valid (tulis lengkap dengan tanda hubung, misalnya 978-979-3062-79-2)`,
      ];
}

function checkRequiredText(
  value: string,
  label: string,
  limit: number,
): string[] {
  return value === ''
    ? [`${label} wajib diisi`]
    : checkLength(value, label, limit);
}

function checkLength(value: string, label: string, limit: number): string[] {
  return maxLength(value, limit) ? [] : [`${label} maksimal ${limit} karakter`];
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
