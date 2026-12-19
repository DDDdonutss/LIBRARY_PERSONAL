import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { trimString } from '../../common/transforms/trim-string.js';
import { BookStatus } from '../../generated/prisma/enums.js';

const isNotUndefined = (_object: object, value: unknown) => value !== undefined;

export class UpdateBookDto {
  @ValidateIf(isNotUndefined)
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title?: string;

  @ValidateIf(isNotUndefined)
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  author?: string;

  @ValidateIf(isNotUndefined)
  @IsEnum(BookStatus)
  status?: BookStatus;

  @IsOptional()
  @IsUUID()
  categoryId?: string | null;
}
