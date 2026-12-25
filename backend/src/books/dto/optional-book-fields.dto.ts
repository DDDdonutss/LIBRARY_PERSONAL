import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { trimString } from '../../common/transforms/trim-string.js';
import { IsDateOnly } from '../../common/validators/is-date-only.js';
import { IsOptionalButNotNull } from '../../common/validators/is-optional-but-not-null.js';
import { BookStatus } from '../../generated/prisma/enums.js';
import {
  MAX_NOTES_LENGTH,
  MAX_PAGE_COUNT,
  MAX_RATING,
  MIN_PAGE_COUNT,
  MIN_RATING,
} from '../book-limits.js';
import { normalizeIsbn } from '../isbn.js';
import { IsIsbn } from '../validators/is-isbn.js';
import { IsPublishedYear } from '../validators/is-published-year.js';

const withoutIsbnSeparators = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? normalizeIsbn(value) : value;

export class OptionalBookFieldsDto {
  @IsOptionalButNotNull()
  @IsEnum(BookStatus)
  status?: BookStatus;

  @IsOptional()
  @IsDateOnly()
  startedOn?: string | null;

  @IsOptional()
  @IsDateOnly()
  finishedOn?: string | null;

  @IsOptional()
  @IsInt()
  @Min(MIN_RATING)
  @Max(MAX_RATING)
  rating?: number | null;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_NOTES_LENGTH)
  notes?: string | null;

  @IsOptional()
  @IsPublishedYear()
  publishedYear?: number | null;

  @IsOptional()
  @IsInt()
  @Min(MIN_PAGE_COUNT)
  @Max(MAX_PAGE_COUNT)
  pageCount?: number | null;

  @IsOptional()
  @Transform(withoutIsbnSeparators)
  @IsIsbn()
  isbn?: string | null;

  @IsOptional()
  @IsUUID()
  categoryId?: string | null;
}
