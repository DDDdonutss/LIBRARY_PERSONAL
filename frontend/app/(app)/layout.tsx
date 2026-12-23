'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { ErrorAlert } from '@/components/ErrorAlert';
import { errorMessages, getMe, isUnauthorized } from '@/lib/api';
import { clearToken, useToken } from '@/lib/auth';
import { CurrentUserContext } from '@/lib/currentUser';
import { currentPathWithQuery, loginHref } from '@/lib/navigation';
import type { User } from '@/lib/types';
import { primaryButtonClass, secondaryButtonClass } from '@/lib/ui';

interface Session {
  attemptKey: string;
  user?: User;
  errors?: string[];
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const token = useToken();
  const router = useRouter();
  const signedInDuringVisit = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [session, setSession] = useState<Session | null>(null);
  const attemptKey = `${token}#${attempt}`;

  useEffect(() => {
    if (token) signedInDuringVisit.current = true;
    if (token !== null) return;
    const next = signedInDuringVisit.current ? undefined : currentPathWithQuery();
    router.replace(loginHref({ next }));
  }, [token, router]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    getMe()
      .then((user) => {
        if (active) setSession({ attemptKey, user });
      })
      .catch((error: unknown) => {
        if (active && !isUnauthorized(error)) {
          setSession({ attemptKey, errors: errorMessages(error) });
        }
      });
    return () => {
      active = false;
    };
  }, [token, attemptKey]);

  const current = token && session?.attemptKey === attemptKey ? session : null;

  if (!current) {
    return <p className="p-6 text-sm text-ink-muted">Memuat…</p>;
  }

  if (!current.user) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4 p-6">
        <ErrorAlert messages={current.errors ?? []} />
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setAttempt((count) => count + 1)}
            className={primaryButtonClass}
          >
            Coba lagi
          </button>
          <button type="button" onClick={clearToken} className={secondaryButtonClass}>
            Keluar
          </button>
        </div>
      </div>
    );
  }

  const currentUser = {
    user: current.user,
    replaceUser: (user: User) => setSession({ attemptKey, user }),
  };

  return (
    <CurrentUserContext value={currentUser}>
      <AppHeader userName={current.user.name} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 print:max-w-none print:p-0">
        {children}
      </main>
    </CurrentUserContext>
  );
}
