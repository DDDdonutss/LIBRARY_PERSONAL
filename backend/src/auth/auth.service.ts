import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Prisma } from '../generated/prisma/client.js';
import {
  hasPrismaErrorCode,
  PrismaErrorCode,
} from '../prisma/prisma-errors.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import type { JwtPayload } from './interfaces/authenticated-user.interface.js';
import {
  exceedsBcryptLimit,
  hashPassword,
  isCorrectPassword,
  PASSWORD_TOO_LONG_MESSAGE,
} from './password.js';
import { publicUserSelect, type PublicUser } from './public-user.js';

const EMAIL_TAKEN_MESSAGE = 'Email sudah terdaftar';
const INVALID_CREDENTIALS_MESSAGE = 'Email atau password salah';

const versionedUserSelect = {
  ...publicUserSelect,
  tokenVersion: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    if (exceedsBcryptLimit(registerDto.password)) {
      throw new BadRequestException(PASSWORD_TOO_LONG_MESSAGE);
    }

    const email = normalizeEmail(registerDto.email);
    await this.ensureEmailIsAvailable(email);

    const { tokenVersion, ...user } = await this.createUser({
      name: registerDto.name,
      email,
      passwordHash: await hashPassword(registerDto.password),
    });

    return {
      message: 'Registrasi berhasil',
      user,
      accessToken: await this.createAccessToken(user, tokenVersion),
    };
  }

  async login(loginDto: LoginDto) {
    if (exceedsBcryptLimit(loginDto.password)) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const userWithHash = await this.prisma.user.findUnique({
      where: { email: normalizeEmail(loginDto.email) },
      select: { ...versionedUserSelect, passwordHash: true },
    });

    if (
      !userWithHash ||
      !(await isCorrectPassword(loginDto.password, userWithHash.passwordHash))
    ) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const { passwordHash: _passwordHash, tokenVersion, ...user } = userWithHash;

    return {
      message: 'Login berhasil',
      user,
      accessToken: await this.createAccessToken(user, tokenVersion),
    };
  }

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: publicUserSelect,
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }

  private async ensureEmailIsAvailable(email: string): Promise<void> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException(EMAIL_TAKEN_MESSAGE);
    }
  }

  private async createUser(data: Prisma.UserCreateInput) {
    try {
      return await this.prisma.user.create({
        data,
        select: versionedUserSelect,
      });
    } catch (error) {
      if (
        hasPrismaErrorCode(error, PrismaErrorCode.UniqueConstraintViolation)
      ) {
        throw new ConflictException(EMAIL_TAKEN_MESSAGE);
      }
      throw error;
    }
  }

  private createAccessToken(
    user: PublicUser,
    tokenVersion: number,
  ): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      tokenVersion,
    };
    return this.jwtService.signAsync(payload);
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
