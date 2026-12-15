'use client';

import type { ReactNode } from 'react';
import HeaderView from '@/views/HeaderView';
import FooterView from '@/views/FooterView';
import { useCartViewModel } from '@/viewModels/cartViewModel';
import RouteAccess from './RouteAccess';

export default function MarketShell({ children }: { children: ReactNode }) {
  const { itemCount } = useCartViewModel();
  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <HeaderView cartCount={itemCount} />
    <main id="conteudo" tabIndex={-1}><RouteAccess>{children}</RouteAccess></main>
    <FooterView />
  </>;
}
