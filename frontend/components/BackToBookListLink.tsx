'use client';

import Link from 'next/link';
import { useRememberedBookListHref } from '@/lib/navigation';

export function BackToBookListLink() {
  const href = useRememberedBookListHref();

  return (
    <Link href={href} className="text-sm font-medium text-accent-ink hover:underline">
      ← Kembali ke daftar buku
    </Link>
  );
}
