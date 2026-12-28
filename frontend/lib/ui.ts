export const inputClass =
  'mt-1 block w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm shadow-sm focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus-soft disabled:bg-surface-muted';

export const compactSelectClass =
  'rounded-md border border-line-strong bg-surface px-2 py-1 text-sm disabled:bg-surface-muted';

export const labelClass = 'block text-sm font-medium text-ink-soft';

const buttonShape =
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50';
const buttonBase = `${buttonShape} px-4 py-2`;
const compactButtonBase = `${buttonShape} px-3 py-1.5`;

const secondaryColors =
  'border border-line-strong bg-surface text-ink-soft hover:bg-surface-subtle focus:ring-focus';
const dangerColors = 'bg-danger text-white hover:bg-danger-hover focus:ring-danger-focus';

export const primaryButtonClass = `${buttonBase} bg-accent text-white hover:bg-accent-hover focus:ring-focus`;

export const secondaryButtonClass = `${buttonBase} ${secondaryColors}`;

export const dangerButtonClass = `${buttonBase} ${dangerColors}`;

export const compactSecondaryButtonClass = `${compactButtonBase} ${secondaryColors}`;

export const compactDangerButtonClass = `${compactButtonBase} ${dangerColors}`;

export const cardClass = 'rounded-lg border border-line bg-surface p-6 shadow-sm';
