import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { trimString } from '../../common/transforms/trim-string.js';
import { IsDateOnly } from '../../common/validators/is-date-only.js';
import { IsOptionalButNotNull } from '../../common/validators/is-optional-but-not-null.js';
import { BookStatus } from '../../generated/prisma/enums.js';
import { MAX_AUTHOR_LENGTH, MAX_TITLE_LENGTH } from '../book-limits.js';

export class UpdateBookDto {
  @IsOptionalButNotNull()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_TITLE_LENGTH)
  title?: string;

  @IsOptionalButNotNull()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_AUTHOR_LENGTH)
  author?: string;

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
  @IsUUID()
  categoryId?: string | null;
}
