import type { FormEvent } from 'react';
import { hasActiveFilters, WITHOUT_CATEGORY, type BookListQuery } from '@/lib/bookListQuery';
import {
  BOOK_SORTS,
  BOOK_STATUSES,
  NO_CATEGORY_LABEL,
  SORT_LABELS,
  STATUS_LABELS,
} from '@/lib/labels';
import type { BookSort, BookStatus, Category } from '@/lib/types';
import { inputClass, labelClass, secondaryButtonClass } from '@/lib/ui';

interface BookFiltersProps {
  query: BookListQuery;
  categories: Category[] | null;
  finishedYears: string[];
  onChange: (changes: Partial<BookListQuery>) => void;
  onReset: () => void;
}

export function BookFilters({
  query,
  categories,
  finishedYears,
  onChange,
  onReset,
}: BookFiltersProps) {
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = new FormData(event.currentTarget).get('search');
    onChange({ search: typeof search === 'string' ? search.trim() : '' });
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <form
        key={query.search}
        onSubmit={handleSearch}
        role="search"
        className="flex min-w-64 flex-1 items-end gap-2"
      >
        <div className="flex-1">
          <label htmlFor="search" className={labelClass}>
            Cari judul atau penulis
          </label>
          <input
            id="search"
            name="search"
            type="search"
            maxLength={200}
            placeholder="Mis. clean code atau Martin"
            defaultValue={query.search}
            className={inputClass}
          />
        </div>
        <button type="submit" className={secondaryButtonClass}>
          Cari
        </button>
      </form>

      <div>
        <label htmlFor="status-filter" className={labelClass}>
          Status
        </label>
        <select
          id="status-filter"
          value={query.status}
          onChange={(event) => onChange({ status: event.target.value as BookStatus | '' })}
          className={inputClass}
        >
          <option value="">Semua status</option>
          {BOOK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="category-filter" className={labelClass}>
          Kategori
        </label>
        <select
          id="category-filter"
          value={query.categoryId}
          onChange={(event) => onChange({ categoryId: event.target.value })}
          disabled={categories === null}
          className={inputClass}
        >
          <option value="">Semua kategori</option>
          <option value={WITHOUT_CATEGORY}>{NO_CATEGORY_LABEL}</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="finished-year-filter" className={labelClass}>
          Tahun selesai
        </label>
        <select
          id="finished-year-filter"
          value={query.finishedYear}
          onChange={(event) => onChange({ finishedYear: event.target.value })}
          className={inputClass}
        >
          <option value="">Semua tahun</option>
          {finishedYears.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="sort" className={labelClass}>
          Urutkan
        </label>
        <select
          id="sort"
          value={query.sort}
          onChange={(event) => onChange({ sort: event.target.value as BookSort })}
          className={inputClass}
        >
          {BOOK_SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters(query) && (
        <button type="button" onClick={onReset} className={secondaryButtonClass}>
          Hapus filter
        </button>
      )}
    </div>
  );
}
