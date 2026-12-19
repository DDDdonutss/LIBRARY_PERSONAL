import { type INestApplication, ValidationPipe } from '@nestjs/common';
import type { Express } from 'express';
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';

const API_PREFIX = 'api/v1';
const DEFAULT_CORS_ORIGIN = 'http://localhost:3000';
const HEADERS_READABLE_BY_FRONTEND = ['Retry-After'];

export function configureApp(app: INestApplication): void {
  hidePoweredByHeader(app);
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

function hidePoweredByHeader(app: INestApplication): void {
  const expressApp: Express = app.getHttpAdapter().getInstance();
  expressApp.disable('x-powered-by');
}

function parseCorsOrigins(value = DEFAULT_CORS_ORIGIN): string[] {
  return value.split(',').map((origin) => origin.trim());
}
