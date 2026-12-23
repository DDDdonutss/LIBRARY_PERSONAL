import { compare, hash } from 'bcrypt';

const BCRYPT_COST = 12;
const BCRYPT_MAX_PASSWORD_BYTES = 72;

export const PASSWORD_TOO_LONG_MESSAGE =
  'Password melebihi batas ukuran yang didukung';

export function exceedsBcryptLimit(password: string): boolean {
  return Buffer.byteLength(password, 'utf8') > BCRYPT_MAX_PASSWORD_BYTES;
}

export function hashPassword(password: string): Promise<string> {
  return hash(password, BCRYPT_COST);
}

export async function isCorrectPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return !exceedsBcryptLimit(password) && compare(password, passwordHash);
}
