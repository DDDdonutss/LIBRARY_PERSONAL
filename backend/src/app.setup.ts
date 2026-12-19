import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';

const API_PREFIX = 'api/v1';
const DEFAULT_CORS_ORIGIN = 'http://localhost:3000';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX);
  app.enableCors({ origin: parseCorsOrigins(process.env.CORS_ORIGIN) });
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
