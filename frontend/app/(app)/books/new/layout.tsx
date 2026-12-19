import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tambah Buku',
};

export default function NewBookLayout({ children }: LayoutProps<'/books/new'>) {
  return children;
}
