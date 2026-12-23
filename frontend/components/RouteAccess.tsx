'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import { loginUrl } from '@/services/session';
import { StatePanel } from './market';

function requiredRole(path: string) {
  if (/^\/admin(?:\/|$)/.test(path)) return 'admin';
  if (path === '/sell' || path === '/seller/products' || /^\/products\/[^/]+\/edit$/.test(path)) return 'seller';
  if (['/profile', '/orders', '/checkout', '/seller/request'].includes(path)) return 'user';
  return null;
}

export default function RouteAccess({ children }: { children: ReactNode }) {
  const { ready, user, expired } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const role = requiredRole(pathname);

  useEffect(() => {
    if (role && ready && !user) {
      const { pathname, search, hash } = window.location;
      router.replace(loginUrl(pathname + search + hash, expired));
    }
  }, [role, ready, user, expired, router]);

  if (!role) return <>{children}</>;
  if (!ready || !user) return <div className="page-container"><p className="session-loading" role="status">Verificando sua sessão…</p></div>;
  const allowed = role === 'user' || user.role === 'admin' || role === 'seller' && user.role === 'seller';
  if (allowed) return <>{children}</>;
  return <div className="page-container"><StatePanel title="Acesso restrito" message="Sua conta não tem permissão para abrir esta página.">
    <Link className="btn-primary" href={role === 'seller' ? '/seller/request' : '/'}>{role === 'seller' ? 'Solicitar acesso de vendedor' : 'Voltar ao início'}</Link>
  </StatePanel></div>;
}
