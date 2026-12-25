'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { startTransition, Suspense, useEffect, useMemo, useState } from 'react';
import { BookCsvButtons } from '@/components/BookCsvButtons';
import { BookFilters } from '@/components/BookFilters';
import { BookListToolbar } from '@/components/BookListToolbar';
import { BookTable } from '@/components/BookTable';
import { ErrorAlert } from '@/components/ErrorAlert';
import { Pagination } from '@/components/Pagination';
import { SuccessAlert } from '@/components/SuccessAlert';
import { errorMessages, updateBook } from '@/lib/api';
import { statusChange } from '@/lib/bookInput';
import {
  bookListHref,
  bookReportHref,
  FIRST_PAGE,
  hasActiveFilters,
  isListStale,
  parseBookListQuery,
  withoutFilters,
  type BookListQuery,
} from '@/lib/bookListQuery';
import {
  EMPTY_SELECTION,
  toggleBook,
  togglePage,
  type SelectionChange,
} from '@/lib/bookSelection';
import { readBooksPerPage, saveBooksPerPage, type BooksPerPage } from '@/lib/booksPerPage';
import { localToday } from '@/lib/date';
import { rememberBookListHref } from '@/lib/navigation';
import { dateLossWarning } from '@/lib/readingDates';
import type { Book, BookStatus } from '@/lib/types';
import { primaryButtonClass, secondaryButtonClass } from '@/lib/ui';
import { useBookCsv } from '@/lib/useBookCsv';
import { useBookList } from '@/lib/useBookList';
import { useCategories } from '@/lib/useCategories';
import { useFinishedYears } from '@/lib/useFinishedYears';

const loadingMessage = <p className="text-sm text-ink-muted">Memuat…</p>;

const emptyBoxClass =
  'rounded-lg border border-dashed border-line-strong bg-surface px-6 py-10 text-center text-sm text-ink-muted';

export default function BooksPage() {
  return (
    <Suspense fallback={loadingMessage}>
      <BookListView />
    </Suspense>
  );
}

function BookListView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = useMemo(() => parseBookListQuery(searchParams), [searchParams]);
  const href = bookListHref(query);
  const { categories } = useCategories();
  const [booksPerPage, setBooksPerPage] = useState(readBooksPerPage);

  const {
    list,
    errors,
    selection,
    reloadCount,
    reload,
    replaceBook,
    changeSelection,
    selectWholeList,
  } = useBookList(query, booksPerPage);
  const finishedYears = useFinishedYears(query.finishedYear, reloadCount);
  const [bulkResult, setBulkResult] = useState('');
  const [savingIds, setSavingIds] = useState<ReadonlySet<string>>(() => new Set());
  const [statusErrors, setStatusErrors] = useState<string[]>([]);
  const csv = useBookCsv(() => reloadWithResult(''));

  useEffect(() => {
    rememberBookListHref(href);
  }, [href]);

  function reloadWithResult(result: string) {
    setBulkResult(result);
    reload();
  }

  function select(change: SelectionChange) {
    setBulkResult('');
    changeSelection(change);
  }

  function clearSelection() {
    changeSelection(() => EMPTY_SELECTION);
  }

  function showBulkResult(result: string) {
    clearSelection();
    reloadWithResult(result);
  }

  function showList(changes: Partial<BookListQuery>) {
    setBulkResult('');
    router.push(bookListHref({ ...query, page: FIRST_PAGE, ...changes }), { scroll: false });
  }

  function changeBooksPerPage(count: BooksPerPage) {
    saveBooksPerPage(count);
    startTransition(() => {
      setBooksPerPage(count);
      showList({ page: FIRST_PAGE });
    });
  }

  async function changeStatus(book: Book, status: BookStatus) {
    if (status === book.status) return;
    const warning = dateLossWarning(book, status);
    if (warning && !window.confirm(warning)) return;

    setSavingIds((ids) => new Set(ids).add(book.id));
    setStatusErrors([]);
    setBulkResult('');
    try {
      const updated = await updateBook(book.id, statusChange(book, status, localToday()));
      replaceBook(updated);
      if (isListStale(query, book, updated)) reload();
    } catch (error) {
      setStatusErrors(errorMessages(error));
    } finally {
      setSavingIds((ids) => withoutId(ids, book.id));
    }
  }

  const total = list?.meta.total;

  function renderList() {
    if (errors) return <ErrorAlert messages={errors} />;
    if (!list) return loadingMessage;

    const { data, meta } = list;

    if (meta.total === 0) {
      return hasActiveFilters(query) ? (
        <p className={emptyBoxClass}>Tidak ada buku yang cocok.</p>
      ) : (
        <div className={emptyBoxClass}>
          <p>Belum ada buku.</p>
          <Link href="/books/new" className="mt-2 inline-block font-medium text-accent-ink hover:underline">
            Tambah buku pertama
          </Link>
        </div>
      );
    }

    return (
      <>
        <BookTable
          books={data}
          selection={selection}
          savingIds={savingIds}
          onToggleBook={(book) => select((selected) => toggleBook(selected, book))}
          onTogglePage={() => select((selected) => togglePage(selected, data))}
          onStatusChange={(book, status) => void changeStatus(book, status)}
        />
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          onPageChange={(page) => showList({ page })}
        />
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-ink">Daftar Buku</h1>
        <div className="flex flex-wrap gap-2">
          <BookCsvButtons
            task={csv.task}
            onExport={() => void csv.exportCollection()}
            onImport={(file) => void csv.importFile(file)}
          />
          <Link href={bookReportHref(query)} className={secondaryButtonClass}>
            Cetak
          </Link>
          <Link href="/books/new" className={primaryButtonClass}>
            Tambah buku
          </Link>
        </div>
      </div>

      <SuccessAlert message={csv.notice} />
      <ErrorAlert messages={csv.errors} />

      <BookFilters
        query={query}
        categories={categories}
        finishedYears={finishedYears}
        onChange={showList}
        onReset={() => showList(withoutFilters(query))}
      />

      <ErrorAlert messages={statusErrors} />

      <div className="space-y-4">
        {(total !== 0 || bulkResult) && (
          <BookListToolbar
            list={list}
            selection={selection}
            result={bulkResult}
            categories={categories}
            booksPerPage={booksPerPage}
            onBooksPerPageChange={changeBooksPerPage}
            onSelectWholeList={selectWholeList}
            onClearSelection={clearSelection}
            onBooksChanged={showBulkResult}
          />
        )}
        {renderList()}
      </div>
    </div>
  );
}

function withoutId(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const remaining = new Set(ids);
  remaining.delete(id);
  return remaining;
}
