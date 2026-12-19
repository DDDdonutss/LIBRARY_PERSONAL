import { ValidateIf } from 'class-validator';

export function IsOptionalButNotNull(): PropertyDecorator {
  return ValidateIf((_object: object, value: unknown) => value !== undefined);
}
