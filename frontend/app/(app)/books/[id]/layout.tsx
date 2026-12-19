import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Detail Buku',
};

export default function BookDetailLayout({ children }: LayoutProps<'/books/[id]'>) {
  return children;
}
