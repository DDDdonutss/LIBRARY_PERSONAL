'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { clearToken } from '@/lib/auth';
import { secondaryButtonClass } from '@/lib/ui';

const NAV_ITEMS = [
  { href: '/books', label: 'Buku' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/account', label: 'Akun' },
] as const;

export function AppHeader({ userName }: { userName: string }) {
  const pathname = usePathname();

  return (
    <header className="border-b border-line bg-surface print:hidden">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/books" className="text-lg font-semibold text-ink">
            Personal Library
          </Link>
          <nav aria-label="Menu utama" className="flex gap-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                    active ? 'bg-accent-soft text-accent-ink' : 'text-ink-muted hover:bg-surface-muted'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ThemeSwitcher />
          <span className="text-sm text-ink-muted wrap-anywhere">
            Halo, <span className="font-medium text-ink">{userName}</span>
          </span>
          <button type="button" onClick={clearToken} className={secondaryButtonClass}>
            Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
