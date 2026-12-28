import { ValidateBy } from 'class-validator';
import { isIsbn } from '../isbn.js';

export function IsIsbn(): PropertyDecorator {
  return ValidateBy({
    name: 'isIsbn',
    validator: {
      validate: isIsbn,
      defaultMessage: () => '$property must be a valid ISBN-10 or ISBN-13',
    },
  });
}
