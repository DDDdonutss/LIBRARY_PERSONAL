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
import { IsOptionalButNotNull } from '../../common/validators/is-optional-but-not-null.js';
import { BookStatus } from '../../generated/prisma/enums.js';

export class UpdateBookDto {
  @IsOptionalButNotNull()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title?: string;

  @IsOptionalButNotNull()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  author?: string;

  @IsOptionalButNotNull()
  @IsEnum(BookStatus)
  status?: BookStatus;

  @IsOptional()
  @IsUUID()
  categoryId?: string | null;
}
