import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export const MAX_IMPORT_CSV_LENGTH = 1_000_000;

export class ImportBooksDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_IMPORT_CSV_LENGTH)
  csv: string;
}
