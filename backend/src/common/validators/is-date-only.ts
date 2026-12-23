import { ValidateBy } from 'class-validator';
import { isDateOnly } from '../dates/date-only.js';

export function IsDateOnly(): PropertyDecorator {
  return ValidateBy({
    name: 'isDateOnly',
    validator: {
      validate: isDateOnly,
      defaultMessage: () =>
        '$property must be a valid date in YYYY-MM-DD format',
    },
  });
}
