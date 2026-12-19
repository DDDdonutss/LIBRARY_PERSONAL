export const JWT_ALGORITHM = 'HS256';

const MIN_JWT_SECRET_LENGTH = 32;
const DEFAULT_JWT_EXPIRES_IN = '1d';

const SECONDS_PER_UNIT = {
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 24 * 60 * 60,
} as const;

type TimeUnit = keyof typeof SECONDS_PER_UNIT;

const DURATION_PATTERN = /^(\d+)([smhd])?$/i;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be set and at least ${MIN_JWT_SECRET_LENGTH} characters long`,
    );
  }

  return secret;
}

export function getJwtExpiresIn(): number {
  const value = process.env.JWT_EXPIRES_IN ?? DEFAULT_JWT_EXPIRES_IN;
  const seconds = parseDurationInSeconds(value);

  if (!Number.isSafeInteger(seconds) || seconds <= 0) {
    throw new Error(
      `JWT_EXPIRES_IN must be a positive whole number of seconds (e.g. "3600") ` +
        `or a number with unit s, m, h, or d (e.g. "15m", "1d"); got "${value}"`,
    );
  }

  return seconds;
}

function parseDurationInSeconds(value: string): number {
  const match = DURATION_PATTERN.exec(value.trim());
  if (!match) {
    return Number.NaN;
  }

  const [, amount, unit = 's'] = match;
  return Number(amount) * SECONDS_PER_UNIT[unit.toLowerCase() as TimeUnit];
}
