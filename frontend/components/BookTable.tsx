import Link from 'next/link';
import { RatingStars } from './RatingStars';
import { BOOK_STATUSES, STATUS_LABELS } from '@/lib/labels';
import { readingDateSummary } from '@/lib/readingDates';
import type { Book, BookStatus } from '@/lib/types';

const COLUMNS = ['Judul', 'Penulis', 'Status', 'Kategori', 'Rating'];
const NO_RATING = '–';

interface BookTableProps {
  books: Book[];
  savingIds: ReadonlySet<string>;
  onStatusChange: (book: Book, status: BookStatus) => void;
}

export function BookTable({ books, savingIds, onStatusChange }: BookTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface shadow-sm">
      <table className="min-w-full divide-y divide-line text-sm">
        <thead className="bg-surface-subtle text-left text-ink-muted">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-faint">
          {books.map((book) => (
            <tr key={book.id}>
              <td className="px-4 py-3">
                <Link href={`/books/${book.id}`} className="font-medium text-accent-ink hover:underline">
                  {book.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-ink-soft">{book.author}</td>
              <td className="px-4 py-3">
                <select
                  aria-label={`Status buku ${book.title}`}
                  value={book.status}
                  disabled={savingIds.has(book.id)}
                  onChange={(event) => onStatusChange(book, event.target.value as BookStatus)}
                  className="rounded-md border border-line-strong bg-surface px-2 py-1 text-sm disabled:bg-surface-muted"
                >
                  {BOOK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
                <p className="mt-1 whitespace-nowrap text-xs text-ink-muted empty:hidden">
                  {readingDateSummary(book)}
                </p>
              </td>
              <td className="px-4 py-3 text-ink-soft">{book.category?.name ?? 'Tanpa kategori'}</td>
              <td className="px-4 py-3 text-ink-faint">
                {book.rating === null ? NO_RATING : <RatingStars rating={book.rating} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
