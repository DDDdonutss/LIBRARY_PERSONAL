import { ValidateBy } from 'class-validator';
import {
  EARLIEST_PUBLISHED_YEAR,
  latestPublishedYear,
} from '../book-limits.js';

export function IsPublishedYear(): PropertyDecorator {
  return ValidateBy({
    name: 'isPublishedYear',
    validator: {
      validate: isPublishedYear,
      defaultMessage: () =>
        `$property must be a year from ${EARLIEST_PUBLISHED_YEAR} to next year`,
    },
  });
}

function isPublishedYear(value: unknown): boolean {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= EARLIEST_PUBLISHED_YEAR &&
    value <= latestPublishedYear()
  );
}
