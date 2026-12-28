'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ErrorAlert } from '@/components/ErrorAlert';
import { StatCard } from '@/components/StatCard';
import { errorMessages, getStats } from '@/lib/api';
import {
  bookListHref,
  WHOLE_COLLECTION,
  WITHOUT_CATEGORY,
  type BookListQuery,
} from '@/lib/bookListQuery';
import { localToday, yearOf } from '@/lib/date';
import { BOOK_STATUSES, NO_CATEGORY_LABEL, STATUS_LABELS } from '@/lib/labels';
import type { BookStats } from '@/lib/types';
import { cardClass } from '@/lib/ui';

interface StatsState {
  stats?: BookStats;
  errors?: string[];
}

export default function DashboardPage() {
  const [state, setState] = useState<StatsState | null>(null);
  const [currentYear] = useState(() => yearOf(localToday()));

  useEffect(() => {
    let active = true;
    getStats()
      .then((stats) => {
        if (active) setState({ stats });
      })
      .catch((error: unknown) => {
        if (active) setState({ errors: errorMessages(error) });
      });
    return () => {
      active = false;
    };
  }, []);

  function renderContent() {
    if (!state) return <p className="text-sm text-ink-muted">Memuat…</p>;
    if (!state.stats) return <ErrorAlert messages={state.errors ?? []} />;

    const { total, byStatus, byCategory, finishedByYear } = state.stats;
    const finishedThisYear =
      finishedByYear.find(({ year }) => String(year) === currentYear)?.count ?? 0;

    if (total === 0) {
      return (
        <div className="rounded-lg border border-dashed border-line-strong bg-surface px-6 py-10 text-center text-sm text-ink-muted">
          <p>Belum ada buku.</p>
          <Link href="/books/new" className="mt-2 inline-block font-medium text-accent-ink hover:underline">
            Tambah buku pertama
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard label="Total buku" count={total} href={filteredListHref({})} />
          {BOOK_STATUSES.map((status) => (
            <StatCard
              key={status}
              label={STATUS_LABELS[status]}
              count={byStatus[status]}
              href={filteredListHref({ status })}
            />
          ))}
          <StatCard
            label="Selesai tahun ini"
            count={finishedThisYear}
            href={filteredListHref({ finishedYear: currentYear })}
            className="col-span-2 lg:col-span-1"
          />
        </div>

        <section className={cardClass} aria-labelledby="category-heading">
          <h2 id="category-heading" className="mb-4 text-lg font-semibold text-ink">
            Per kategori
          </h2>
          <ul className="space-y-3">
            {byCategory.map((item) => {
              const categoryId = item.categoryId ?? WITHOUT_CATEGORY;
              const percent = Math.round((item.count / total) * 100);
              return (
                <li key={categoryId}>
                  <Link href={filteredListHref({ categoryId })} className="group block">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-accent-ink group-hover:underline">
                        {item.name ?? NO_CATEGORY_LABEL}
                      </span>
                      <span className="text-ink-muted">
                        {item.count} buku ({percent}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-surface-muted" aria-hidden="true">
                      <div className="h-2 rounded-full bg-chart" style={{ width: `${percent}%` }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>
      {renderContent()}
    </div>
  );
}

function filteredListHref(filter: Partial<BookListQuery>): string {
  return bookListHref({ ...WHOLE_COLLECTION, ...filter });
}
