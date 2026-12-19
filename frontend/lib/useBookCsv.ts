import { useState } from 'react';
import { errorMessages, exportBooksCsv, importBooksCsv } from './api';
import { decodeCsvFile, exportFilename, importSummary, validateImportFile } from './bookCsv';
import { saveFile } from './download';

export type CsvTask = 'export' | 'import';

interface BookCsv {
  task: CsvTask | null;
  notice: string;
  errors: string[];
  exportCollection: () => Promise<void>;
  importFile: (file: File) => Promise<void>;
}

export function useBookCsv(onImported: () => void): BookCsv {
  const [task, setTask] = useState<CsvTask | null>(null);
  const [notice, setNotice] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  function showOutcome(nextNotice: string, nextErrors: string[]) {
    setNotice(nextNotice);
    setErrors(nextErrors);
  }

  async function exportCollection() {
    setTask('export');
    showOutcome('', []);
    try {
      saveFile(await exportBooksCsv(), exportFilename(new Date()));
    } catch (error) {
      showOutcome('', errorMessages(error));
    } finally {
      setTask(null);
    }
  }

  async function importFile(file: File) {
    const problems = validateImportFile(file);
    if (problems.length > 0) {
      showOutcome('', problems);
      return;
    }

    setTask('import');
    showOutcome('', []);
    try {
      const result = await importBooksCsv(decodeCsvFile(await file.arrayBuffer()));
      showOutcome(importSummary(result), []);
      if (result.imported > 0) onImported();
    } catch (error) {
      showOutcome('', errorMessages(error));
    } finally {
      setTask(null);
    }
  }

  return { task, notice, errors, exportCollection, importFile };
}
