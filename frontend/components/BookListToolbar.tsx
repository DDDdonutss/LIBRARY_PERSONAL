'use client';

import { useRef } from 'react';
import { BooksPerPageSelect } from './BooksPerPageSelect';
import { BulkActions } from './BulkActions';
import type { BookSelection } from '@/lib/bookSelection';
import type { BooksPerPage } from '@/lib/booksPerPage';
import type { BookList, Category } from '@/lib/types';

const toolbarClass = 'flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1.5 py-1.5 text-sm';
const pinnedClass = `${toolbarClass} sticky top-0 z-10 rounded-md px-3 font-medium shadow-sm`;
const selectingClass = `${pinnedClass} bg-accent-soft text-accent-ink`;
const resultClass = `${pinnedClass} bg-success-soft text-success-ink`;
const summaryClass = `${toolbarClass} text-ink-muted`;

interface BookListToolbarProps {
  list: BookList | undefined;
  selection: BookSelection;
  result: string;
  categories: Category[] | null;
  booksPerPage: BooksPerPage;
  onBooksPerPageChange: (count: BooksPerPage) => void;
  onSelectWholeList: () => Promise<void>;
  onClearSelection: () => void;
  onBooksChanged: (result: string) => void;
}

export function BookListToolbar({
  list,
  selection,
  result,
  categories,
  booksPerPage,
  onBooksPerPageChange,
  onSelectWholeList,
  onClearSelection,
  onBooksChanged,
}: BookListToolbarProps) {
  const status = useRef<HTMLParagraphElement>(null);
  const selecting = selection.size > 0;

  function moveFocusToStatus() {
    status.current?.focus({ preventScroll: true });
  }

  function statusText() {
    if (selecting) return `${selection.size} buku dipilih`;
    if (result) return result;
    return list && `${list.meta.total} buku`;
  }

  function modeClass() {
    if (selecting) return selectingClass;
    return result ? resultClass : summaryClass;
  }

  return (
    <div className={modeClass()}>
      <p ref={status} role="status" tabIndex={-1}>
        {statusText()}
      </p>
      {selecting && list ? (
        <BulkActions
          selection={selection}
          list={list}
          categories={categories}
          onSelectWholeList={onSelectWholeList}
          onClear={() => {
            moveFocusToStatus();
            onClearSelection();
          }}
          onDone={(outcome) => {
            moveFocusToStatus();
            onBooksChanged(outcome);
          }}
        />
      ) : (
        <div className="ml-auto">
          <BooksPerPageSelect value={booksPerPage} onChange={onBooksPerPageChange} />
        </div>
      )}
    </div>
  );
}
