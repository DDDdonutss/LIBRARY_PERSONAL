import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cetak Laporan Buku',
};

export default function BookReportLayout({ children }: LayoutProps<'/books/print'>) {
  return children;
}
