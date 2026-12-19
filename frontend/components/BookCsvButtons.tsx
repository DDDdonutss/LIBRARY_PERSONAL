'use client';

import { useRef, type ChangeEvent } from 'react';
import { CSV_FILE_TYPES } from '@/lib/bookCsv';
import type { CsvTask } from '@/lib/useBookCsv';
import { secondaryButtonClass } from '@/lib/ui';

interface BookCsvButtonsProps {
  task: CsvTask | null;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function BookCsvButtons({ task, onExport, onImport }: BookCsvButtonsProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  function takeChosenFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onImport(file);
  }

  return (
    <>
      <button
        type="button"
        className={secondaryButtonClass}
        disabled={task !== null}
        onClick={onExport}
      >
        {task === 'export' ? 'Mengekspor…' : 'Ekspor CSV'}
      </button>
      <button
        type="button"
        className={secondaryButtonClass}
        disabled={task !== null}
        onClick={() => fileInput.current?.click()}
      >
        {task === 'import' ? 'Mengimpor…' : 'Impor CSV'}
      </button>
      <input
        ref={fileInput}
        type="file"
        accept={CSV_FILE_TYPES}
        className="hidden"
        onChange={takeChosenFile}
      />
    </>
  );
}
