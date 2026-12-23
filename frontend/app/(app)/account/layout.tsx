import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Akun',
};

export default function AccountLayout({ children }: LayoutProps<'/account'>) {
  return children;
}
