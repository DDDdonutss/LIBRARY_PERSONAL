'use client';

import type { ReactNode } from 'react';
import { THEME_LABELS } from '@/lib/labels';
import { THEME_PREFERENCES, type ThemePreference } from '@/lib/theme';
import { saveThemePreference, useThemePreference } from '@/lib/themePreference';

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'h-4 w-4',
  'aria-hidden': true,
} as const;

const THEME_ICONS: Record<ThemePreference, ReactNode> = {
  light: (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  dark: (
    <svg {...iconProps}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  ),
  system: (
    <svg {...iconProps}>
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  ),
};

export function ThemeSwitcher() {
  const current = useThemePreference();

  return (
    <div
      role="group"
      aria-label="Tema"
      className="inline-flex rounded-md border border-line-strong bg-surface p-0.5"
    >
      {THEME_PREFERENCES.map((preference) => (
        <button
          key={preference}
          type="button"
          title={THEME_LABELS[preference]}
          aria-pressed={current === preference}
          onClick={() => saveThemePreference(preference)}
          className="rounded p-1.5 text-ink-muted transition-colors hover:text-ink focus:outline-none focus:ring-2 focus:ring-focus aria-pressed:bg-surface-muted aria-pressed:text-ink"
        >
          {THEME_ICONS[preference]}
          <span className="sr-only">{THEME_LABELS[preference]}</span>
        </button>
      ))}
    </div>
  );
}
