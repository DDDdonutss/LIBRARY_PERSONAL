import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { compare, hash } from 'bcrypt';
import { AccountService } from './account.service.js';

const USER_ID = 'user-1';
const PASSWORD = 'password123';
const NEW_PASSWORD = 'password-baru-456';
const PASSWORD_OF_72_BYTES = 'é'.repeat(36);
const PASSWORD_OF_74_BYTES = 'é'.repeat(37);
const WRONG_PASSWORD = new BadRequestException('Password saat ini salah');

async function setup(password = PASSWORD) {
  const prisma = {
    user: {
      findUnique: vi
        .fn()
        .mockResolvedValue({ passwordHash: await hash(password, 4) }),
      update: vi.fn().mockResolvedValue({ id: USER_ID }),
      delete: vi.fn().mockResolvedValue({ id: USER_ID }),
    },
  };
  return { service: new AccountService(prisma as never), prisma };
}

describe('AccountService.changePassword', () => {
  it('berhasil: menyimpan hash password baru dan mengakhiri semua sesi lama', async () => {
    const { service, prisma } = await setup();

    await expect(
      service.changePassword(USER_ID, {
        currentPassword: PASSWORD,
        newPassword: NEW_PASSWORD,
      }),
    ).resolves.toEqual({ message: 'Password berhasil diganti' });

    const { where, data } = prisma.user.update.mock.calls[0][0];
    expect(where).toEqual({ id: USER_ID });
    expect(data.tokenVersion).toEqual({ increment: 1 });
    await expect(compare(NEW_PASSWORD, data.passwordHash)).resolves.toBe(true);
  });

  it('password saat ini salah → 400 tanpa mengubah apa pun', async () => {
    const { service, prisma } = await setup();

    await expect(
      service.changePassword(USER_ID, {
        currentPassword: 'password-salah',
        newPassword: NEW_PASSWORD,
      }),
    ).rejects.toThrow(WRONG_PASSWORD);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('password saat ini yang hanya cocok pada 72 byte pertama → 400', async () => {
    const { service, prisma } = await setup(PASSWORD_OF_72_BYTES);

    await expect(
      service.changePassword(USER_ID, {
        currentPassword: PASSWORD_OF_74_BYTES,
        newPassword: NEW_PASSWORD,
      }),
    ).rejects.toThrow(WRONG_PASSWORD);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('password baru sama dengan password saat ini → 400 tanpa mengubah apa pun', async () => {
    const { service, prisma } = await setup();

    await expect(
      service.changePassword(USER_ID, {
        currentPassword: PASSWORD,
        newPassword: PASSWORD,
      }),
    ).rejects.toThrow(
      new BadRequestException(
        'Password baru harus berbeda dari password saat ini',
      ),
    );
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('password baru tepat 72 byte diterima', async () => {
    const { service } = await setup();

    await expect(
      service.changePassword(USER_ID, {
        currentPassword: PASSWORD,
        newPassword: PASSWORD_OF_72_BYTES,
      }),
    ).resolves.toEqual({ message: 'Password berhasil diganti' });
  });

  it('password baru > 72 byte → 400 tanpa mengubah apa pun', async () => {
    const { service, prisma } = await setup();

    await expect(
      service.changePassword(USER_ID, {
        currentPassword: PASSWORD,
        newPassword: PASSWORD_OF_74_BYTES,
      }),
    ).rejects.toThrow(
      new BadRequestException('Password melebihi batas ukuran yang didukung'),
    );
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('user sudah tidak ada → 401', async () => {
    const { service, prisma } = await setup();
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.changePassword(USER_ID, {
        currentPassword: PASSWORD,
        newPassword: NEW_PASSWORD,
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});

describe('AccountService.deleteAccount', () => {
  it('berhasil: menghapus user itu saja', async () => {
    const { service, prisma } = await setup();

    await expect(
      service.deleteAccount(USER_ID, { currentPassword: PASSWORD }),
    ).resolves.toEqual({ message: 'Akun berhasil dihapus' });
    expect(prisma.user.delete).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: USER_ID } }),
    );
  });

  it('password salah → 400 dan akun tidak dihapus', async () => {
    const { service, prisma } = await setup();

    await expect(
      service.deleteAccount(USER_ID, { currentPassword: 'password-salah' }),
    ).rejects.toThrow(WRONG_PASSWORD);
    expect(prisma.user.delete).not.toHaveBeenCalled();
  });

  it('user sudah tidak ada → 401', async () => {
    const { service, prisma } = await setup();
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.deleteAccount(USER_ID, { currentPassword: PASSWORD }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.user.delete).not.toHaveBeenCalled();
  });
});
