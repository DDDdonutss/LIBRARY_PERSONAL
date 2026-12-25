'use client';

import { useEffect, useRef, useState, type FormEvent, type SyntheticEvent } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { WarningAlert } from './WarningAlert';
import { updateBooks } from '@/lib/api';
import { WITHOUT_CATEGORY } from '@/lib/bookListQuery';
import {
  datesLostWarning,
  emptyDatesNote,
  NO_BULK_EDIT,
  toBulkChanges,
  validateBulkEdit,
} from '@/lib/bulkEdit';
import { BOOK_STATUSES, NO_CATEGORY_LABEL, STATUS_LABELS } from '@/lib/labels';
import type { Book, BookStatus, Category } from '@/lib/types';
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from '@/lib/ui';
import { useSubmission } from '@/lib/useSubmission';

const UNCHANGED_LABEL = 'Tidak diubah';

interface BulkEditDialogProps {
  books: Book[];
  categories: Category[] | null;
  onSaved: (updated: number) => void;
  onClose: () => void;
}

export function BulkEditDialog({ books, categories, onSaved, onClose }: BulkEditDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState(NO_BULK_EDIT);
  const { errors, submitting, submit } = useSubmission();
  const warning = datesLostWarning(books, values.status);
  const note = emptyDatesNote(books, values.status);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function save() {
    const ids = books.map((book) => book.id);
    const { updated } = await updateBooks(ids, toBulkChanges(values));
    dialog.current?.close();
    onSaved(updated);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(validateBulkEdit(values), save);
  }

  function stayOpenWhileSaving(event: SyntheticEvent) {
    if (submitting) event.preventDefault();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="bulk-edit-heading"
      onCancel={stayOpenWhileSaving}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-line bg-surface p-6 text-ink shadow-lg backdrop:bg-black/50"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 id="bulk-edit-heading" className="text-lg font-semibold">
          Ubah {books.length} buku
        </h2>
        <ErrorAlert messages={errors} />

        <div>
          <label htmlFor="bulk-status" className={labelClass}>
            Status
          </label>
          <select
            id="bulk-status"
            value={values.status}
            onChange={(event) =>
              setValues({ ...values, status: event.target.value as BookStatus | '' })
            }
            className={inputClass}
          >
            <option value="">{UNCHANGED_LABEL}</option>
            {BOOK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bulk-category" className={labelClass}>
            Kategori
          </label>
          <select
            id="bulk-category"
            value={values.categoryId}
            onChange={(event) => setValues({ ...values, categoryId: event.target.value })}
            disabled={categories === null}
            className={inputClass}
          >
            <option value="">{UNCHANGED_LABEL}</option>
            <option value={WITHOUT_CATEGORY}>{NO_CATEGORY_LABEL}</option>
            {categories?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {warning && <WarningAlert>{warning}</WarningAlert>}
        {note && <p className="text-sm text-ink-muted">{note}</p>}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            disabled={submitting}
            className={secondaryButtonClass}
          >
            Batal
          </button>
          <button type="submit" disabled={submitting} className={primaryButtonClass}>
            {submitting ? 'Menyimpan…' : 'Simpan perubahan'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
