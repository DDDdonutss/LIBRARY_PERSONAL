import type { Metadata } from 'next';
import Link from 'next/link';
import { primaryButtonClass } from '@/lib/ui';

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan',
};

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-accent-ink">404</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Alamat yang Anda buka tidak ada. Periksa kembali alamatnya atau kembali ke halaman utama.
        </p>
        <Link href="/" className={`${primaryButtonClass} mt-6`}>
          Kembali ke halaman utama
        </Link>
      </div>
    </main>
  );
}
