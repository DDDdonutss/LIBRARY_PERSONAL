import { BOOKS_PER_PAGE_OPTIONS, type BooksPerPage } from '@/lib/booksPerPage';
import { compactSelectClass } from '@/lib/ui';

interface BooksPerPageSelectProps {
  value: BooksPerPage;
  onChange: (count: BooksPerPage) => void;
}

export function BooksPerPageSelect({ value, onChange }: BooksPerPageSelectProps) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink-muted">
      Buku per halaman
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value) as BooksPerPage)}
        className={compactSelectClass}
      >
        {BOOKS_PER_PAGE_OPTIONS.map((count) => (
          <option key={count} value={count}>
            {count}
          </option>
        ))}
      </select>
    </label>
  );
}
