const DEFAULT_AUTH_RATE_LIMIT_PER_MINUTE = 5;
const WHOLE_NUMBER_PATTERN = /^\d+$/;

export function getAuthRateLimitPerMinute(): number {
  const value =
    process.env.AUTH_RATE_LIMIT_PER_MINUTE ??
    String(DEFAULT_AUTH_RATE_LIMIT_PER_MINUTE);
  const limit = parseWholeNumber(value);

  if (!Number.isSafeInteger(limit) || limit < 1) {
    throw new Error(
      `AUTH_RATE_LIMIT_PER_MINUTE must be a positive whole number; got "${value}"`,
    );
  }

  return limit;
}

function parseWholeNumber(value: string): number {
  const trimmed = value.trim();
  return WHOLE_NUMBER_PATTERN.test(trimmed) ? Number(trimmed) : Number.NaN;
}
