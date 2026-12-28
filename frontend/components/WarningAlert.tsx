import type { ReactNode } from 'react';

export function WarningAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="rounded-md border border-warning-line bg-warning-soft px-4 py-3 text-sm text-warning-ink"
    >
      {children}
    </div>
  );
}
