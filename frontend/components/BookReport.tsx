'use client';

import { useEffect } from 'react';
import { readingDays, reportNumber, statusTotals } from '@/lib/bookReport';
import { formatDate, formatLongDate } from '@/lib/format';
import { STATUS_LABELS } from '@/lib/labels';
import { APP_NAME } from '@/lib/metadata';
import { RATINGS } from '@/lib/rating';
import type { Book, IsoDate, User } from '@/lib/types';

const COLUMNS = ['No', 'Buku', 'Rating', 'Status', 'Mulai', 'Selesai'];
const NO_VALUE = '–';

const mutedClass = 'text-xs text-paper-muted';
const headerCellClass = 'whitespace-nowrap py-1.5 font-medium';
const cellClass = 'whitespace-nowrap py-2 pr-5';

interface BookReportProps {
  owner: User;
  books: Book[];
  filters: string[];
  printedOn: IsoDate;
}

export function BookReport({ owner, books, filters, printedOn }: BookReportProps) {
  useEffect(() => {
    document.title = `Laporan buku ${printedOn}`;
  }, [printedOn]);

  return (
    <article className="mx-auto max-w-[210mm] bg-paper p-6 text-[13px] leading-normal text-paper-ink shadow-md sm:p-[15mm] print:max-w-none print:p-0 print:shadow-none">
      <header className="flex justify-between gap-4 border-b-2 border-paper-accent pb-4">
        <div>
          <p className="text-lg font-medium text-paper-accent">{APP_NAME}</p>
          <p className={mutedClass}>Koleksi buku pribadi</p>
        </div>
        <div className="text-right">
          <h1 className="text-[22px] font-medium leading-tight">Laporan buku</h1>
          <p className={mutedClass}>No. {reportNumber(printedOn)}</p>
          <p className={mutedClass}>Dicetak {formatLongDate(printedOn)}</p>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 py-4 wrap-anywhere">
        <div>
          <p className={mutedClass}>Pemilik koleksi</p>
          <p className="font-medium">{owner.name}</p>
          <p className={mutedClass}>{owner.email}</p>
        </div>
        <div className="text-right">
          <p className={mutedClass}>Isi laporan</p>
          {filters.length === 0 ? (
            <>
              <p className="font-medium">Seluruh koleksi</p>
              <p className={mutedClass}>Semua status dan kategori</p>
            </>
          ) : (
            filters.map((filter) => (
              <p key={filter} className="font-medium">
                {filter}
              </p>
            ))
          )}
        </div>
      </div>

      <div className="overflow-x-auto print:overflow-visible">
        <table className="w-full min-w-xl text-xs print:min-w-0">
          <thead className="border-b border-paper-ink text-left text-paper-muted">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} scope="col" className={`${headerCellClass} pr-5`}>
                  {column}
                </th>
              ))}
              <th scope="col" className={`${headerCellClass} text-right`}>
                Lama
              </th>
            </tr>
          </thead>
          <tbody>
            {books.map((book, index) => (
              <BookRow key={book.id} number={index + 1} book={book} />
            ))}
          </tbody>
        </table>
      </div>

      <dl className="ml-auto mt-3.5 w-55 break-inside-avoid">
        {statusTotals(books).map(({ status, count }) => (
          <div key={status} className="flex justify-between py-0.75">
            <dt className={mutedClass}>{STATUS_LABELS[status]}</dt>
            <dd>{count}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between border-t border-paper-ink pt-2 text-[15px] font-medium">
          <dt>Total buku</dt>
          <dd>{books.length}</dd>
        </div>
      </dl>
    </article>
  );
}

function BookRow({ number, book }: { number: number; book: Book }) {
  const days = readingDays(book);

  return (
    <tr className="break-inside-avoid border-b-[0.5px] border-paper-line align-top">
      <td className={cellClass}>{number}</td>
      <td className="w-full py-2 pr-5 wrap-anywhere">
        <p className="font-medium">{book.title}</p>
        <p className="text-paper-muted">
          {[book.author, book.category?.name].filter(Boolean).join(', ')}
        </p>
      </td>
      <td className={cellClass}>
        {book.rating === null ? NO_VALUE : `${book.rating}/${RATINGS.length}`}
      </td>
      <td className={cellClass}>{STATUS_LABELS[book.status]}</td>
      <td className={cellClass}>{book.startedOn ? formatDate(book.startedOn) : NO_VALUE}</td>
      <td className={cellClass}>{book.finishedOn ? formatDate(book.finishedOn) : NO_VALUE}</td>
      <td className="whitespace-nowrap py-2 text-right">{days === null ? NO_VALUE : `${days} hari`}</td>
    </tr>
  );
}
