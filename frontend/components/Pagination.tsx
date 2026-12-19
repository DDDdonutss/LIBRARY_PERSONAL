import { secondaryButtonClass } from '@/lib/ui';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  return (
    <nav aria-label="Navigasi halaman" className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className={secondaryButtonClass}
      >
        Sebelumnya
      </button>
      <span className="text-sm text-ink-muted">
        Halaman {page} dari {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className={secondaryButtonClass}
      >
        Berikutnya
      </button>
    </nav>
  );
}
