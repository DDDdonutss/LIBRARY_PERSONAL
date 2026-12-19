import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  type HttpException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaErrorCode } from './prisma-errors.js';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  override catch(
    exception: Prisma.PrismaClientKnownRequestError,
    host: ArgumentsHost,
  ): void {
    const mapped = toHttpException(exception);

    if (mapped) {
      this.logger.warn(
        `${exception.code} → ${mapped.getStatus()}: ${toSingleLine(exception.message)}`,
      );
    }

    super.catch(mapped ?? exception, host);
  }
}

export function toHttpException(
  error: Prisma.PrismaClientKnownRequestError,
): HttpException | undefined {
  switch (error.code) {
    case PrismaErrorCode.UniqueConstraintViolation:
      return new ConflictException('Data sudah ada');
    case PrismaErrorCode.ForeignKeyViolation:
      return new BadRequestException('Data terkait tidak ditemukan');
    case PrismaErrorCode.RecordNotFound:
      return new NotFoundException('Data tidak ditemukan');
    default:
      return undefined;
  }
}

function toSingleLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}
