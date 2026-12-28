import Link from 'next/link';
import { WarningAlert } from './WarningAlert';
import { STATUS_LABELS } from '@/lib/labels';
import { useSameBooks } from '@/lib/useSameBooks';

interface SameBookWarningProps {
  title: string;
  author: string;
}

export function SameBookWarning({ title, author }: SameBookWarningProps) {
  const books = useSameBooks(title.trim(), author.trim());
  if (books.length === 0) return null;

  return (
    <WarningAlert>
      <p>Buku dengan judul dan penulis ini sudah ada di koleksi Anda:</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 wrap-anywhere">
        {books.map((book) => (
          <li key={book.id}>
            {book.title} ({STATUS_LABELS[book.status]}),{' '}
            <Link href={`/books/${book.id}`} target="_blank" className="font-medium underline">
              lihat di tab baru
            </Link>
          </li>
        ))}
      </ul>
    </WarningAlert>
  );
}
