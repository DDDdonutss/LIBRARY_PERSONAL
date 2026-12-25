import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { trimString } from '../../common/transforms/trim-string.js';
import { BookStatus } from '../../generated/prisma/enums.js';
import { MAX_AUTHOR_LENGTH, MAX_TITLE_LENGTH } from '../book-limits.js';
import { EARLIEST_READING_YEAR } from '../reading-progress.js';

export const DEFAULT_PAGE_LIMIT = 10;
export const MAX_PAGE_LIMIT = 100;

export const MAX_PAGE = Math.floor(Number.MAX_SAFE_INTEGER / MAX_PAGE_LIMIT);

export const WITHOUT_CATEGORY = 'none';

const LAST_FOUR_DIGIT_YEAR = 9999;

export const BOOK_SORTS = [
  'newest',
  'title',
  'author',
  'finished',
  'rating',
] as const;
export type BookSort = (typeof BOOK_SORTS)[number];

export class QueryBooksDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_LIMIT)
  limit: number = DEFAULT_PAGE_LIMIT;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(200)
  search?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_TITLE_LENGTH)
  title?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_AUTHOR_LENGTH)
  author?: string;

  @IsOptional()
  @IsEnum(BookStatus)
  status?: BookStatus;

  @IsOptional()
  @ValidateIf((query: QueryBooksDto) => query.categoryId !== WITHOUT_CATEGORY)
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(EARLIEST_READING_YEAR)
  @Max(LAST_FOUR_DIGIT_YEAR)
  finishedYear?: number;

  @IsOptional()
  @IsIn(BOOK_SORTS)
  sort: BookSort = 'newest';
}
