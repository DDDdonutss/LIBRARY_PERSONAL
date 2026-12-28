const NUL_REJECTED_BY_POSTGRES = '\0';

export function trimText(text: string): string {
  return text.replaceAll(NUL_REJECTED_BY_POSTGRES, '').trim();
}

export const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? trimText(value) : value;
