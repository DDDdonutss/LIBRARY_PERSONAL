import Link from 'next/link';
import { RatingStars } from './RatingStars';
import { SelectionCheckbox } from './SelectionCheckbox';
import { isPageSelected, type BookSelection } from '@/lib/bookSelection';
import { BOOK_STATUSES, NO_CATEGORY_LABEL, STATUS_LABELS } from '@/lib/labels';
import { readingDateSummary } from '@/lib/readingDates';
import type { Book, BookStatus } from '@/lib/types';
import { compactSelectClass } from '@/lib/ui';

const COLUMNS = ['Judul', 'Penulis', 'Status', 'Kategori', 'Rating'];
const NO_RATING = '–';

interface BookTableProps {
  books: Book[];
  selection: BookSelection;
  savingIds: ReadonlySet<string>;
  onToggleBook: (book: Book) => void;
  onTogglePage: () => void;
  onStatusChange: (book: Book, status: BookStatus) => void;
}

export function BookTable({
  books,
  selection,
  savingIds,
  onToggleBook,
  onTogglePage,
  onStatusChange,
}: BookTableProps) {
  const pageSelected = isPageSelected(selection, books);

  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface shadow-sm">
      <table className="min-w-full divide-y divide-line text-sm">
        <thead className="bg-surface-subtle text-left text-ink-muted">
          <tr>
            <th scope="col" className="w-0">
              <SelectionCheckbox
                label="Pilih semua buku di halaman ini"
                checked={pageSelected}
                partlyChecked={!pageSelected && books.some((book) => selection.has(book.id))}
                onChange={onTogglePage}
              />
            </th>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-faint">
          {books.map((book) => (
            <tr key={book.id} className={selection.has(book.id) ? 'bg-accent-soft/50' : undefined}>
              <td className="w-0">
                <SelectionCheckbox
                  label={`Pilih buku ${book.title}`}
                  checked={selection.has(book.id)}
                  onChange={() => onToggleBook(book)}
                />
              </td>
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
                  className={compactSelectClass}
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
              <td className="px-4 py-3 text-ink-soft">{book.category?.name ?? NO_CATEGORY_LABEL}</td>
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
