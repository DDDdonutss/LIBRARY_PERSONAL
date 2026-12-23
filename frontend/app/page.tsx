'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useToken } from '@/lib/auth';

export default function HomePage() {
  const token = useToken();
  const router = useRouter();

  useEffect(() => {
    if (token === undefined) return;
    router.replace(token ? '/books' : '/login');
  }, [token, router]);

  return <p className="p-6 text-sm text-ink-muted">Memuat…</p>;
}
