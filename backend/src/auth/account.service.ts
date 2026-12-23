import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { DeleteAccountDto } from './dto/delete-account.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import {
  exceedsBcryptLimit,
  hashPassword,
  isCorrectPassword,
  PASSWORD_TOO_LONG_MESSAGE,
} from './password.js';
import { publicUserSelect, type PublicUser } from './public-user.js';

const WRONG_PASSWORD_MESSAGE = 'Password saat ini salah';
const SAME_PASSWORD_MESSAGE =
  'Password baru harus berbeda dari password saat ini';

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  updateProfile(userId: string, dto: UpdateProfileDto): Promise<PublicUser> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { name: dto.name },
      select: publicUserSelect,
    });
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    if (exceedsBcryptLimit(dto.newPassword)) {
      throw new BadRequestException(PASSWORD_TOO_LONG_MESSAGE);
    }
    if (dto.newPassword === dto.currentPassword) {
      throw new BadRequestException(SAME_PASSWORD_MESSAGE);
    }

    await this.verifyCurrentPassword(userId, dto.currentPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: await hashPassword(dto.newPassword),
        tokenVersion: { increment: 1 },
      },
      select: { id: true },
    });

    return { message: 'Password berhasil diganti' };
  }

  async deleteAccount(userId: string, dto: DeleteAccountDto) {
    await this.verifyCurrentPassword(userId, dto.currentPassword);
    await this.prisma.user.delete({
      where: { id: userId },
      select: { id: true },
    });

    return { message: 'Akun berhasil dihapus' };
  }

  private async verifyCurrentPassword(
    userId: string,
    password: string,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });

    if (!user) {
      throw new UnauthorizedException();
    }
    if (!(await isCorrectPassword(password, user.passwordHash))) {
      throw new BadRequestException(WRONG_PASSWORD_MESSAGE);
    }
  }
}
