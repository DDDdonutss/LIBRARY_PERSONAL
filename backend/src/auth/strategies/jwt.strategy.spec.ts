import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy.js';

const IDENTITY = { id: 'user-1', email: 'user@example.com' };
const TOKEN_FROM_BEFORE_VERSIONING = {
  sub: IDENTITY.id,
  email: IDENTITY.email,
};

type StoredUser = typeof IDENTITY & { tokenVersion: number };

function setup(found: StoredUser | null) {
  const findUnique = vi.fn().mockResolvedValue(found);
  const prisma = { user: { findUnique } };
  const strategy = new JwtStrategy(prisma as never);
  return { strategy, findUnique };
}

describe('JwtStrategy.validate', () => {
  beforeEach(() => {
    vi.stubEnv('JWT_SECRET', 'x'.repeat(32));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('user masih ada → identitas diambil dari database, bukan dari payload', async () => {
    const { strategy, findUnique } = setup({ ...IDENTITY, tokenVersion: 2 });

    await expect(
      strategy.validate({
        sub: IDENTITY.id,
        email: 'lama@example.com',
        tokenVersion: 2,
      }),
    ).resolves.toEqual(IDENTITY);
    expect(findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: IDENTITY.id } }),
    );
  });

  it('user sudah dihapus → 401', async () => {
    const { strategy } = setup(null);

    await expect(
      strategy.validate({
        sub: IDENTITY.id,
        email: IDENTITY.email,
        tokenVersion: 0,
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('password sudah diganti sejak token terbit → 401', async () => {
    const { strategy } = setup({ ...IDENTITY, tokenVersion: 2 });

    await expect(
      strategy.validate({
        sub: IDENTITY.id,
        email: IDENTITY.email,
        tokenVersion: 1,
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('token lama tanpa tokenVersion tetap berlaku selama password belum pernah diganti', async () => {
    const { strategy } = setup({ ...IDENTITY, tokenVersion: 0 });

    await expect(
      strategy.validate(TOKEN_FROM_BEFORE_VERSIONING),
    ).resolves.toEqual(IDENTITY);
  });

  it('token lama tanpa tokenVersion → 401 setelah password diganti', async () => {
    const { strategy } = setup({ ...IDENTITY, tokenVersion: 1 });

    await expect(
      strategy.validate(TOKEN_FROM_BEFORE_VERSIONING),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
