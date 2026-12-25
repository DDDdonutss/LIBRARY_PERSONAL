'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { startTransition, Suspense, useEffect, useMemo, useState } from 'react';
import { BookCsvButtons } from '@/components/BookCsvButtons';
import { BookFilters } from '@/components/BookFilters';
import { BooksPerPageSelect } from '@/components/BooksPerPageSelect';
import { BookTable } from '@/components/BookTable';
import { ErrorAlert } from '@/components/ErrorAlert';
import { Pagination } from '@/components/Pagination';
import { SuccessAlert } from '@/components/SuccessAlert';
import { errorMessages, getBooks, updateBook } from '@/lib/api';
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
import { readBooksPerPage, saveBooksPerPage, type BooksPerPage } from '@/lib/booksPerPage';
import { localToday } from '@/lib/date';
import { rememberBookListHref } from '@/lib/navigation';
import { dateLossWarning } from '@/lib/readingDates';
import type { Book, BookList, BookStatus } from '@/lib/types';
import { primaryButtonClass, secondaryButtonClass } from '@/lib/ui';
import { useBookCsv } from '@/lib/useBookCsv';
import { useCategories } from '@/lib/useCategories';
import { useFinishedYears } from '@/lib/useFinishedYears';

interface ListState {
  href: string;
  list?: BookList;
  errors?: string[];
}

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

  const [listState, setListState] = useState<ListState | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const finishedYears = useFinishedYears(query.finishedYear, reloadCount);
  const [savingIds, setSavingIds] = useState<ReadonlySet<string>>(() => new Set());
  const [statusErrors, setStatusErrors] = useState<string[]>([]);
  const csv = useBookCsv(() => setReloadCount((count) => count + 1));

  useEffect(() => {
    rememberBookListHref(href);
  }, [href]);

  useEffect(() => {
    let active = true;
    const requestedHref = bookListHref(query);
    getBooks(query, booksPerPage)
      .then((list) => {
        if (!active) return;
        if (isPastLastPage(list, query.page)) {
          router.replace(bookListHref({ ...query, page: list.meta.totalPages }));
          return;
        }
        setListState({ href: requestedHref, list });
      })
      .catch((error: unknown) => {
        if (active) setListState({ href: requestedHref, errors: errorMessages(error) });
      });
    return () => {
      active = false;
    };
  }, [query, booksPerPage, reloadCount, router]);

  function showList(changes: Partial<BookListQuery>) {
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
    try {
      const updated = await updateBook(book.id, statusChange(book, status, localToday()));
      setListState((current) =>
        current?.list ? { ...current, list: replaceBook(current.list, updated) } : current,
      );
      if (isListStale(query, book, updated)) {
        setReloadCount((count) => count + 1);
      }
    } catch (error) {
      setStatusErrors(errorMessages(error));
    } finally {
      setSavingIds((ids) => withoutId(ids, book.id));
    }
  }

  const current = listState?.href === href ? listState : null;
  const total = current?.list?.meta.total;

  function renderList() {
    if (!current) return loadingMessage;
    if (!current.list) return <ErrorAlert messages={current.errors ?? []} />;

    const { data, meta } = current.list;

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
          savingIds={savingIds}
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
        onReset={() => router.push(bookListHref(withoutFilters(query)), { scroll: false })}
      />

      <ErrorAlert messages={statusErrors} />

      <div className="space-y-4">
        {total !== 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">{total && `${total} buku`}</p>
            <BooksPerPageSelect value={booksPerPage} onChange={changeBooksPerPage} />
          </div>
        )}
        {renderList()}
      </div>
    </div>
  );
}

function isPastLastPage(list: BookList, page: number): boolean {
  return list.data.length === 0 && list.meta.totalPages > 0 && page > list.meta.totalPages;
}

function replaceBook(list: BookList, updated: Book): BookList {
  return { ...list, data: list.data.map((book) => (book.id === updated.id ? updated : book)) };
}

function withoutId(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const remaining = new Set(ids);
  remaining.delete(id);
  return remaining;
}
