import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import MarketShell from '@/components/MarketShell';

export const metadata: Metadata = {
  title: { default: 'Qatu | Marketplace', template: '%s | Qatu' },
  description: 'Encontre tecnologia, moda, produtos para casa e alimentos no marketplace Qatu.',
  icons: { icon: '/market/logo.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><AuthProvider><MarketShell>{children}</MarketShell></AuthProvider></body></html>;
}
