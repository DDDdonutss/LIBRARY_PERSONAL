import Link from 'next/link';
import { cardClass } from '@/lib/ui';

interface StatCardProps {
  label: string;
  count: number;
  href: string;
  className?: string;
}

export function StatCard({ label, count, href, className = '' }: StatCardProps) {
  return (
    <Link href={href} className={`${cardClass} group hover:border-accent ${className}`}>
      <p className="text-sm font-medium text-accent-ink group-hover:underline">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">{count}</p>
    </Link>
  );
}
