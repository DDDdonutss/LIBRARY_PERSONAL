import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { IsOptionalButNotNull } from '../../common/validators/is-optional-but-not-null.js';
import { BookStatus } from '../../generated/prisma/enums.js';
import { BookIdsDto } from './book-ids.dto.js';

export class BulkUpdateBooksDto extends BookIdsDto {
  @IsOptionalButNotNull()
  @IsEnum(BookStatus)
  status?: BookStatus;

  @IsOptional()
  @IsUUID()
  categoryId?: string | null;
}
