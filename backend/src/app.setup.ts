import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';

const API_PREFIX = 'api/v1';
const DEFAULT_CORS_ORIGIN = 'http://localhost:3000';
const HEADERS_READABLE_BY_FRONTEND = ['Retry-After'];
const JSON_BODY_LIMIT = '2mb';

export function configureApp(app: NestExpressApplication): void {
  app.disable('x-powered-by');
  app.useBodyParser('json', { limit: JSON_BODY_LIMIT });
  app.setGlobalPrefix(API_PREFIX);
  app.enableCors({
    origin: parseCorsOrigins(process.env.CORS_ORIGIN),
    exposedHeaders: HEADERS_READABLE_BY_FRONTEND,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter(app.getHttpAdapter()));
}

function parseCorsOrigins(value = DEFAULT_CORS_ORIGIN): string[] {
  return value.split(',').map((origin) => origin.trim());
}
