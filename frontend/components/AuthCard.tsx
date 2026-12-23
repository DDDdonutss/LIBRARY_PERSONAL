import type { ReactNode } from 'react';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { cardClass } from '@/lib/ui';

export function AuthCard({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <p className="mb-6 text-center text-lg font-semibold text-ink">Personal Library</p>
        <div className={cardClass}>
          <h1 className="mb-6 text-2xl font-semibold text-ink">{title}</h1>
          {children}
        </div>
        <p className="mt-4 text-center text-sm text-ink-muted">{footer}</p>
        <div className="mt-6 flex justify-center">
          <ThemeSwitcher />
        </div>
      </div>
    </main>
  );
}
