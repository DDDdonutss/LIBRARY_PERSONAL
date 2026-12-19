import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daftar Akun',
};

export default function RegisterLayout({ children }: LayoutProps<'/register'>) {
  return children;
}
