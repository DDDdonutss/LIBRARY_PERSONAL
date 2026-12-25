import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../common/transforms/trim-string.js';
import { IsOptionalButNotNull } from '../../common/validators/is-optional-but-not-null.js';
import { MAX_AUTHOR_LENGTH, MAX_TITLE_LENGTH } from '../book-limits.js';
import { OptionalBookFieldsDto } from './optional-book-fields.dto.js';

export class UpdateBookDto extends OptionalBookFieldsDto {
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
}
