import { isDateOnly } from '../../common/dates/date-only.js';

const SLASH_DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

interface SlashDate {
  dayFirst: string | null;
  monthFirst: string | null;
}

export function createDateReader(allDates: string[]) {
  const slashDates = allDates.map(readSlashDate);
  const usesDayFirst = slashDates.some(isOnlyDayFirst);
  const usesMonthFirst = slashDates.some(isOnlyMonthFirst);

  return (text: string): string[] => {
    if (isDateOnly(text)) {
      return [text];
    }

    const { dayFirst, monthFirst } = readSlashDate(text);
    if (dayFirst && monthFirst && usesDayFirst !== usesMonthFirst) {
      return [usesDayFirst ? dayFirst : monthFirst];
    }
    const dates = [dayFirst, monthFirst].filter((date) => date !== null);
    return [...new Set(dates)];
  };
}

function readSlashDate(text: string): SlashDate {
  const [, first = '', second = '', year = ''] =
    SLASH_DATE_PATTERN.exec(text) ?? [];
  return {
    dayFirst: toRealDate(year, second, first),
    monthFirst: toRealDate(year, first, second),
  };
}

function toRealDate(year: string, month: string, day: string): string | null {
  const date = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
  return isDateOnly(date) ? date : null;
}

function isOnlyDayFirst({ dayFirst, monthFirst }: SlashDate): boolean {
  return dayFirst !== null && monthFirst === null;
}

function isOnlyMonthFirst({ dayFirst, monthFirst }: SlashDate): boolean {
  return monthFirst !== null && dayFirst === null;
}
