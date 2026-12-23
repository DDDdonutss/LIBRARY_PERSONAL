import { exportBooksCsv } from './api';
import { exportFilename } from './bookCsv';

const KEEP_DOWNLOAD_URL_MS = 60_000;

export async function downloadCollection(): Promise<void> {
  saveFile(await exportBooksCsv(), exportFilename(new Date()));
}

function saveFile(file: Blob, filename: string): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), KEEP_DOWNLOAD_URL_MS);
}
