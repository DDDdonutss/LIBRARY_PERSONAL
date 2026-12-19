import Link from 'next/link';
import { BOOK_STATUSES, STATUS_LABELS } from '@/lib/labels';
import type { Book, BookStatus } from '@/lib/types';

const COLUMNS = ['Judul', 'Penulis', 'Status', 'Kategori'];

interface BookTableProps {
  books: Book[];
  savingIds: ReadonlySet<string>;
  onStatusChange: (book: Book, status: BookStatus) => void;
}

export function BookTable({ books, savingIds, onStatusChange }: BookTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50 text-left text-gray-600">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {books.map((book) => (
            <tr key={book.id}>
              <td className="px-4 py-3">
                <Link href={`/books/${book.id}`} className="font-medium text-blue-700 hover:underline">
                  {book.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-gray-700">{book.author}</td>
              <td className="px-4 py-3">
                <select
                  aria-label={`Status buku ${book.title}`}
                  value={book.status}
                  disabled={savingIds.has(book.id)}
                  onChange={(event) => onStatusChange(book, event.target.value as BookStatus)}
                  className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm disabled:bg-gray-100"
                >
                  {BOOK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3 text-gray-700">{book.category?.name ?? 'Tanpa kategori'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
