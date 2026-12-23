import { Module } from '@nestjs/common';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import {
  minutes,
  ThrottlerModule,
  type ThrottlerModuleOptions,
} from '@nestjs/throttler';
import { AccountService } from './account.service.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { getJwtExpiresIn, getJwtSecret, JWT_ALGORITHM } from './jwt.config.js';
import { getAuthRateLimitPerMinute } from './rate-limit.config.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      useFactory: (): JwtModuleOptions => ({
        secret: getJwtSecret(),
        signOptions: {
          algorithm: JWT_ALGORITHM,
          expiresIn: getJwtExpiresIn(),
        },
      }),
    }),
    ThrottlerModule.forRootAsync({
      useFactory: (): ThrottlerModuleOptions => ({
        throttlers: [{ ttl: minutes(1), limit: getAuthRateLimitPerMinute() }],
        errorMessage: 'Terlalu banyak percobaan. Coba lagi nanti.',
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AccountService, JwtStrategy],
})
export class AuthModule {}
