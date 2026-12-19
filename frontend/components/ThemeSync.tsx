'use client';

import { useLayoutEffect } from 'react';
import { applyTheme, useThemePreference, watchSystemTheme } from '@/lib/themePreference';

export function ThemeSync() {
  const preference = useThemePreference();

  useLayoutEffect(() => {
    if (!preference) return;
    applyTheme(preference);
    if (preference === 'system') return watchSystemTheme(() => applyTheme('system'));
  }, [preference]);

  return null;
}
