import {
  fromDateOnly,
  latestDateWorldwide,
} from '../common/dates/date-only.js';

export const MAX_TITLE_LENGTH = 200;
export const MAX_AUTHOR_LENGTH = 150;
export const MAX_NOTES_LENGTH = 2000;
export const MIN_RATING = 1;
export const MAX_RATING = 5;
export const MIN_PAGE_COUNT = 1;
export const MAX_PAGE_COUNT = 99_999;
export const EARLIEST_PUBLISHED_YEAR = 1000;

export function latestPublishedYear(): number {
  return fromDateOnly(latestDateWorldwide()).getUTCFullYear() + 1;
}
