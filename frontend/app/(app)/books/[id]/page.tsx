'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { BackToBookListLink } from '@/components/BackToBookListLink';
import { BookForm } from '@/components/BookForm';
import { ErrorAlert } from '@/components/ErrorAlert';
import { RatingStars } from '@/components/RatingStars';
import { deleteBook, errorMessages, getBook, isBookNotFound, updateBook } from '@/lib/api';
import {
  changedFields,
  toBookFormValues,
  toBookInput,
  type BookFormValues,
} from '@/lib/bookInput';
import { formatDate, formatDateTime } from '@/lib/format';
import { DATE_LABELS, NO_CATEGORY_LABEL, STATUS_LABELS } from '@/lib/labels';
import { useRememberedBookListHref } from '@/lib/navigation';
import { DATE_FIELDS_BY_STATUS, dateLossWarning } from '@/lib/readingDates';
import { confirmSecondCopy, isSameBook } from '@/lib/sameBook';
import type { Book } from '@/lib/types';
import { cardClass, dangerButtonClass } from '@/lib/ui';
import { useCategories } from '@/lib/useCategories';

interface DetailItem {
  label: string;
  value: ReactNode;
  className?: string;
}

interface DetailState {
  id: string;
  book?: Book;
  notFound?: boolean;
  errors?: string[];
}

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const bookListHref = useRememberedBookListHref();
  const { categories, errors: categoryErrors } = useCategories();

  const [detail, setDetail] = useState<DetailState | null>(null);
  const [notice, setNotice] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteErrors, setDeleteErrors] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    getBook(id)
      .then((book) => {
        if (active) setDetail({ id, book });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDetail(isBookNotFound(error) ? { id, notFound: true } : { id, errors: errorMessages(error) });
      });
    return () => {
      active = false;
    };
  }, [id]);

  const current = detail?.id === id ? detail : null;

  if (!current) {
    return <p className="text-sm text-ink-muted">Memuat…</p>;
  }

  if (current.notFound) {
    return (
      <div className="space-y-4">
        <BackToBookListLink />
        <div className="rounded-lg border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-lg font-medium text-ink">Buku tidak ditemukan</p>
          <p className="mt-1 text-sm text-ink-muted">
            Buku ini tidak ada, sudah dihapus, atau bukan milik akun Anda.
          </p>
        </div>
      </div>
    );
  }

  const book = current.book;
  if (!book) {
    return (
      <div className="space-y-4">
        <BackToBookListLink />
        <ErrorAlert messages={current.errors ?? []} />
      </div>
    );
  }

  async function handleSave(values: BookFormValues) {
    if (!book) return;
    setNotice('');

    const input = toBookInput(values);
    const changes = changedFields(book, input);
    if (Object.keys(changes).length === 0) {
      setNotice('Tidak ada perubahan.');
      return;
    }

    const warning = dateLossWarning(book, values.status);
    if (warning && !window.confirm(warning)) return;
    if (!isSameBook(book, input) && !(await confirmSecondCopy(input))) return;

    const updated = await updateBook(book.id, changes);
    setDetail({ id, book: updated });
    setNotice('Perubahan disimpan');
  }

  async function handleDelete() {
    if (!book) return;
    if (!window.confirm(`Hapus buku "${book.title}"? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }

    setDeleting(true);
    setDeleteErrors([]);
    try {
      await deleteBook(book.id);
      router.push(bookListHref);
    } catch (error) {
      setDeleteErrors(errorMessages(error));
      setDeleting(false);
    }
  }

  const details: DetailItem[] = [
    { label: 'Judul', value: book.title },
    { label: 'Penulis', value: book.author },
    { label: 'Status', value: STATUS_LABELS[book.status] },
    ...DATE_FIELDS_BY_STATUS[book.status].map((field) => {
      const date = book[field];
      return { label: DATE_LABELS[field], value: date && formatDate(date) };
    }),
    { label: 'Rating', value: book.rating && <RatingStars rating={book.rating} /> },
    { label: 'Kategori', value: book.category?.name ?? NO_CATEGORY_LABEL },
    { label: 'Tahun terbit', value: book.publishedYear },
    { label: 'Jumlah halaman', value: book.pageCount },
    { label: 'ISBN', value: book.isbn },
    { label: 'Catatan', value: book.notes, className: 'sm:col-span-2' },
    { label: 'Ditambahkan', value: formatDateTime(book.createdAt) },
    { label: 'Terakhir diubah', value: formatDateTime(book.updatedAt) },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <BackToBookListLink />
      <h1 className="text-2xl font-semibold text-ink wrap-anywhere">{book.title}</h1>

      <div className={cardClass}>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label} className={item.className}>
              <dt className="text-xs font-medium uppercase tracking-wide text-ink-faint">{item.label}</dt>
              <dd className="mt-1 whitespace-pre-wrap text-sm text-ink wrap-anywhere">
                {item.value ?? <span className="text-ink-faint">Belum diisi</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <section className={cardClass} aria-labelledby="edit-heading">
        <h2 id="edit-heading" className="mb-4 text-lg font-semibold text-ink">
          Ubah buku
        </h2>
        <div className="space-y-4">
          <ErrorAlert messages={categoryErrors} />
          <BookForm
            key={book.updatedAt}
            initialValues={toBookFormValues(book)}
            categories={categories}
            submitLabel="Simpan perubahan"
            notice={notice}
            fillsDatesOnStatusChange
            onSubmit={handleSave}
          />
        </div>
      </section>

      <section className={cardClass} aria-labelledby="delete-heading">
        <h2 id="delete-heading" className="mb-2 text-lg font-semibold text-ink">
          Hapus buku
        </h2>
        <p className="mb-4 text-sm text-ink-muted">Buku yang dihapus tidak bisa dikembalikan.</p>
        <div className="space-y-3">
          <ErrorAlert messages={deleteErrors} />
          <button type="button" onClick={() => void handleDelete()} disabled={deleting} className={dangerButtonClass}>
            {deleting ? 'Menghapus…' : 'Hapus'}
          </button>
        </div>
      </section>
    </div>
  );
}
