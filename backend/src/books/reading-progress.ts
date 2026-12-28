import { latestDateWorldwide } from '../common/dates/date-only.js';
import { BookStatus } from '../generated/prisma/enums.js';

export const EARLIEST_READING_YEAR = 1900;
const EARLIEST_READING_DATE = `${EARLIEST_READING_YEAR}-01-01`;

export interface ReadingProgress {
  status: BookStatus;
  startedOn: string | null;
  finishedOn: string | null;
}

type ReadingDates = Pick<ReadingProgress, 'startedOn' | 'finishedOn'>;

export const NOT_STARTED: ReadingProgress = {
  status: BookStatus.WANT_TO_READ,
  startedOn: null,
  finishedOn: null,
};

export function changeProgress(
  current: ReadingProgress,
  change: Partial<ReadingProgress>,
): ReadingProgress {
  const status = change.status ?? current.status;
  const kept = { ...current, ...datesClearedBy(status) };
  return {
    status,
    startedOn:
      change.startedOn === undefined ? kept.startedOn : change.startedOn,
    finishedOn:
      change.finishedOn === undefined ? kept.finishedOn : change.finishedOn,
  };
}

export function datesClearedBy(status: BookStatus): Partial<ReadingDates> {
  return {
    ...(!canHaveStartDate(status) && { startedOn: null }),
    ...(!canHaveFinishDate(status) && { finishedOn: null }),
  };
}

export function findProgressProblems({
  status,
  startedOn,
  finishedOn,
}: ReadingProgress): string[] {
  const problems: string[] = [];

  if (startedOn && !canHaveStartDate(status)) {
    problems.push(
      'Tanggal mulai hanya untuk buku yang sedang atau selesai dibaca',
    );
  }
  if (finishedOn && !canHaveFinishDate(status)) {
    problems.push('Tanggal selesai hanya untuk buku yang selesai dibaca');
  }
  if (startedOn && !isPossibleReadingDate(startedOn)) {
    problems.push('Tanggal mulai harus antara 1 Januari 1900 dan hari ini');
  }
  if (finishedOn && !isPossibleReadingDate(finishedOn)) {
    problems.push('Tanggal selesai harus antara 1 Januari 1900 dan hari ini');
  }
  if (startedOn && finishedOn && finishedOn < startedOn) {
    problems.push('Tanggal selesai tidak boleh sebelum tanggal mulai');
  }

  return problems;
}

function canHaveStartDate(status: BookStatus): boolean {
  return status !== BookStatus.WANT_TO_READ;
}

function canHaveFinishDate(status: BookStatus): boolean {
  return status === BookStatus.COMPLETED;
}

function isPossibleReadingDate(date: string): boolean {
  return date >= EARLIEST_READING_DATE && date <= latestDateWorldwide();
}
