'use client';

import { useState } from 'react';
import { BulkEditDialog } from './BulkEditDialog';
import { ErrorAlert } from './ErrorAlert';
import { deleteBooks } from '@/lib/api';
import { canSelectMore, MAX_SELECTED_BOOKS, type BookSelection } from '@/lib/bookSelection';
import { bulkSummary, deleteQuestion } from '@/lib/bulkEdit';
import type { BookList, Category } from '@/lib/types';
import { compactDangerButtonClass, compactSecondaryButtonClass } from '@/lib/ui';
import { useSubmission } from '@/lib/useSubmission';

type BulkRequest = 'selectWholeList' | 'delete';

interface BulkActionsProps {
  selection: BookSelection;
  list: BookList;
  categories: Category[] | null;
  onSelectWholeList: () => Promise<void>;
  onClear: () => void;
  onDone: (result: string) => void;
}

export function BulkActions({
  selection,
  list,
  categories,
  onSelectWholeList,
  onClear,
  onDone,
}: BulkActionsProps) {
  const [editing, setEditing] = useState(false);
  const [latestRequest, setLatestRequest] = useState<BulkRequest>();
  const { errors, submitting, submit } = useSubmission();
  const runningRequest = submitting ? latestRequest : undefined;
  const { total } = list.meta;
  const moreToSelect = canSelectMore(selection, list);

  function send(request: BulkRequest, action: () => Promise<void>) {
    setLatestRequest(request);
    void submit([], action);
  }

  async function deleteSelection() {
    const { deleted } = await deleteBooks([...selection.keys()]);
    onDone(bulkSummary('dihapus', selection.size, deleted));
  }

  function confirmAndDelete() {
    if (window.confirm(deleteQuestion(selection.size))) send('delete', deleteSelection);
  }

  return (
    <>
      {moreToSelect && total <= MAX_SELECTED_BOOKS && (
        <button
          type="button"
          onClick={() => send('selectWholeList', onSelectWholeList)}
          disabled={submitting}
          className="underline disabled:opacity-50"
        >
          {runningRequest === 'selectWholeList' ? 'Memilih…' : `Pilih semua ${total} buku`}
        </button>
      )}
      {moreToSelect && total > MAX_SELECTED_BOOKS && (
        <span>Maksimal {MAX_SELECTED_BOOKS} buku sekaligus. Persempit dengan filter.</span>
      )}

      <div role="group" aria-label="Buku yang dipilih" className="ml-auto flex gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          disabled={submitting}
          className={compactSecondaryButtonClass}
        >
          Ubah
        </button>
        <button
          type="button"
          onClick={confirmAndDelete}
          disabled={submitting}
          className={compactDangerButtonClass}
        >
          {runningRequest === 'delete' ? 'Menghapus…' : 'Hapus'}
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={submitting}
          className={compactSecondaryButtonClass}
        >
          Batal
        </button>
      </div>

      <div className="w-full empty:hidden">
        <ErrorAlert messages={errors} />
      </div>

      {editing && (
        <BulkEditDialog
          books={[...selection.values()]}
          categories={categories}
          onSaved={(updated) => onDone(bulkSummary('diubah', selection.size, updated))}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  );
}
