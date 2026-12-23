'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { BackToBookListLink } from '@/components/BackToBookListLink';
import { BookReport } from '@/components/BookReport';
import { ErrorAlert } from '@/components/ErrorAlert';
import { errorMessages, getAllBooks, getCategories } from '@/lib/api';
import { bookReportHref, parseBookListQuery } from '@/lib/bookListQuery';
import { describeFilters } from '@/lib/bookReport';
import { useCurrentUser } from '@/lib/currentUser';
import { localToday } from '@/lib/date';
import type { Book } from '@/lib/types';
import { primaryButtonClass } from '@/lib/ui';

interface ReportState {
  href: string;
  report?: { books: Book[]; filters: string[] };
  errors?: string[];
}

const loadingMessage = <p className="text-sm text-ink-muted">Memuat…</p>;

export default function BookReportPage() {
  return (
    <Suspense fallback={loadingMessage}>
      <BookReportView />
    </Suspense>
  );
}

function BookReportView() {
  const { user } = useCurrentUser();
  const searchParams = useSearchParams();
  const query = useMemo(() => parseBookListQuery(searchParams), [searchParams]);
  const href = bookReportHref(query);
  const [printedOn] = useState(localToday);
  const [state, setState] = useState<ReportState | null>(null);

  useEffect(() => {
    let active = true;
    const requestedHref = bookReportHref(query);
    Promise.all([getCategories(), getAllBooks(query)])
      .then(([categories, books]) => {
        if (!active) return;
        const filters = describeFilters(query, categories);
        setState({ href: requestedHref, report: { books, filters } });
      })
      .catch((error: unknown) => {
        if (active) setState({ href: requestedHref, errors: errorMessages(error) });
      });
    return () => {
      active = false;
    };
  }, [query]);

  const current = state?.href === href ? state : null;
  const canPrint = !!current?.report && current.report.books.length > 0;

  function renderReport() {
    if (!current) return loadingMessage;
    if (!current.report) return <ErrorAlert messages={current.errors ?? []} />;
    if (!canPrint) {
      return <p className="text-sm text-ink-muted">Tidak ada buku untuk dicetak.</p>;
    }
    return <BookReport {...current.report} owner={user} printedOn={printedOn} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <BackToBookListLink />
        <button
          type="button"
          onClick={() => window.print()}
          disabled={!canPrint}
          className={primaryButtonClass}
        >
          Cetak atau simpan PDF
        </button>
      </div>

      {renderReport()}
    </div>
  );
}
