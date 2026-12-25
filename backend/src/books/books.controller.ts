import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface.js';
import { BooksService } from './books.service.js';
import { BookIdsDto } from './dto/book-ids.dto.js';
import { BulkUpdateBooksDto } from './dto/bulk-update-books.dto.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { ImportBooksDto } from './dto/import-books.dto.js';
import { QueryBooksDto } from './dto/query-books.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Controller('books')
@UseGuards(JwtAuthGuard)
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateBookDto) {
    return this.booksService.create(user.id, dto);
  }

  @Get()
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: QueryBooksDto,
  ) {
    return this.booksService.findAll(user.id, query);
  }

  @Get('stats')
  getStats(@CurrentUser() user: AuthenticatedUser) {
    return this.booksService.getStats(user.id);
  }

  @Get('export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="koleksi-buku.csv"')
  exportCsv(@CurrentUser() user: AuthenticatedUser) {
    return this.booksService.exportCsv(user.id);
  }

  @Post('import')
  @HttpCode(HttpStatus.OK)
  importCsv(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ImportBooksDto,
  ) {
    return this.booksService.importCsv(user.id, dto.csv);
  }

  @Post('bulk-update')
  @HttpCode(HttpStatus.OK)
  updateMany(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: BulkUpdateBooksDto,
  ) {
    return this.booksService.updateMany(user.id, dto);
  }

  @Post('bulk-delete')
  @HttpCode(HttpStatus.OK)
  removeMany(@CurrentUser() user: AuthenticatedUser, @Body() dto: BookIdsDto) {
    return this.booksService.removeMany(user.id, dto.ids);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.booksService.findOne(user.id, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBookDto,
  ) {
    return this.booksService.update(user.id, id, dto);
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.booksService.remove(user.id, id);
  }
}
