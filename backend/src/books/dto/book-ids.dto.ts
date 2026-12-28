import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

export const MAX_BOOK_IDS = 5000;

export class BookIdsDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_BOOK_IDS)
  @IsUUID(undefined, { each: true })
  ids: string[];
}
