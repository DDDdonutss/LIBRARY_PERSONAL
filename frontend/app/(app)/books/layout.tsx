import type { Metadata } from 'next';
import { PAGE_TITLE_TEMPLATE } from '@/lib/metadata';

export const metadata: Metadata = {
  title: {
    default: 'Daftar Buku',
    template: PAGE_TITLE_TEMPLATE,
  },
};

export default function BookListLayout({ children }: LayoutProps<'/books'>) {
  return children;
}
