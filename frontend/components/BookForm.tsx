'use client';

import { useState, type FormEvent } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { InputField } from './InputField';
import { RatingField } from './RatingField';
import { SameBookWarning } from './SameBookWarning';
import { SuccessAlert } from './SuccessAlert';
import { errorMessages } from '@/lib/api';
import { NO_CATEGORY, toBookInput, withEdits, type BookFormValues } from '@/lib/bookInput';
import { localToday } from '@/lib/date';
import { BOOK_STATUSES, DATE_LABELS, NO_CATEGORY_LABEL, STATUS_LABELS } from '@/lib/labels';
import {
  DATE_FIELDS_BY_STATUS,
  EARLIEST_READING_DATE,
  READING_DATE_FIELDS,
  type ReadingDateField,
} from '@/lib/readingDates';
import { isSameBook } from '@/lib/sameBook';
import type { BookStatus, Category } from '@/lib/types';
import { inputClass, labelClass, primaryButtonClass } from '@/lib/ui';
import { validateBook } from '@/lib/validation';

interface BookFormProps {
  initialValues: BookFormValues;
  categories: Category[] | null;
  submitLabel: string;
  notice?: string;
  fillsDatesOnStatusChange?: boolean;
  onSubmit: (values: BookFormValues) => Promise<void>;
}

export function BookForm({
  initialValues,
  categories,
  submitLabel,
  notice = '',
  fillsDatesOnStatusChange = false,
  onSubmit,
}: BookFormProps) {
  const [edits, setEdits] = useState<Partial<BookFormValues>>({});
  const [today, setToday] = useState(localToday);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const values = fillsDatesOnStatusChange
    ? withEdits(initialValues, edits, today)
    : { ...initialValues, ...edits };

  function update<K extends keyof BookFormValues>(field: K, value: BookFormValues[K]) {
    setEdits((current) => ({ ...current, [field]: value }));
  }

  function changeStatus(status: BookStatus) {
    setToday(localToday());
    update('status', status);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const problems = [
      ...incompleteDateErrors(event.currentTarget),
      ...validateBook(toBookInput(values), localToday()),
    ];
    if (problems.length > 0) {
      setErrors(problems);
      return;
    }

    setErrors([]);
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setErrors(errorMessages(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <InputField
        id="book-title"
        label="Judul"
        value={values.title}
        maxLength={200}
        onChange={(title) => update('title', title)}
      />

      <InputField
        id="book-author"
        label="Penulis"
        value={values.author}
        maxLength={150}
        onChange={(author) => update('author', author)}
      />

      {!isSameBook(values, initialValues) && (
        <SameBookWarning title={values.title} author={values.author} />
      )}

      <div>
        <label htmlFor="book-status" className={labelClass}>
          Status
        </label>
        <select
          id="book-status"
          value={values.status}
          onChange={(event) => changeStatus(event.target.value as BookStatus)}
          className={inputClass}
        >
          {BOOK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      {DATE_FIELDS_BY_STATUS[values.status].map((field) => (
        <InputField
          key={field}
          id={`book-${field}`}
          name={field}
          type="date"
          label={`${DATE_LABELS[field]} (opsional)`}
          value={values[field]}
          min={EARLIEST_READING_DATE}
          max={today}
          onChange={(date) => update(field, date)}
        />
      ))}

      <RatingField value={values.rating} onChange={(rating) => update('rating', rating)} />

      <div>
        <label htmlFor="book-category" className={labelClass}>
          Kategori
        </label>
        <select
          id="book-category"
          value={values.categoryId}
          onChange={(event) => update('categoryId', event.target.value)}
          disabled={categories === null}
          className={inputClass}
        >
          <option value={NO_CATEGORY}>
            {categories === null ? 'Memuat kategori…' : NO_CATEGORY_LABEL}
          </option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="book-published-year"
          label="Tahun terbit (opsional)"
          inputMode="numeric"
          value={values.publishedYear}
          maxLength={4}
          onChange={(year) => update('publishedYear', year)}
        />
        <InputField
          id="book-page-count"
          label="Jumlah halaman (opsional)"
          inputMode="numeric"
          value={values.pageCount}
          maxLength={5}
          onChange={(pageCount) => update('pageCount', pageCount)}
        />
      </div>

      <InputField
        id="book-isbn"
        label="ISBN (opsional)"
        hint="10 atau 13 angka, biasanya di sampul belakang buku."
        value={values.isbn}
        onChange={(isbn) => update('isbn', isbn)}
      />

      <div>
        <label htmlFor="book-notes" className={labelClass}>
          Catatan (opsional)
        </label>
        <textarea
          id="book-notes"
          rows={4}
          value={values.notes}
          maxLength={2000}
          onChange={(event) => update('notes', event.target.value)}
          className={inputClass}
        />
      </div>

      {errors.length > 0 ? <ErrorAlert messages={errors} /> : <SuccessAlert message={notice} />}

      <button type="submit" disabled={submitting} className={primaryButtonClass}>
        {submitting ? 'Menyimpan…' : submitLabel}
      </button>
    </form>
  );
}

function incompleteDateErrors(form: HTMLFormElement): string[] {
  const isIncomplete = (field: ReadingDateField) => {
    const input = form.elements.namedItem(field);
    return input instanceof HTMLInputElement && input.validity.badInput;
  };
  return READING_DATE_FIELDS.filter(isIncomplete).map(
    (field) => `${DATE_LABELS[field]} belum lengkap.`,
  );
}
