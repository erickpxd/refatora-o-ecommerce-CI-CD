'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Icon } from '@/components/market';
import { loginUrl } from '@/services/session';

interface HeaderViewProps {
  onSearch?: (query: string) => void;
  cartCount?: number;
}

export default function HeaderView({ onSearch, cartCount = 0 }: HeaderViewProps) {
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const canSell = user?.role === 'seller' || user?.role === 'admin';

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (onSearch) onSearch(query.trim());
    else router.push(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products');
    setMenu(false);
  };

  return <header className="market-header">
    <div className="shell header-main">
      <Link className="brand-logo" href="/" aria-label="Qatu, início">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/market/logo.png" width="106" height="33" alt="Qatu" />
      </Link>
      <form className="header-search" onSubmit={handleSearch} role="search">
        <label className="sr-only" htmlFor="market-search">Buscar produtos</label>
        <input id="market-search" type="search" placeholder="O que você está procurando?" value={query} onChange={event => setQuery(event.target.value)} />
        <button aria-label="Buscar produtos" type="submit"><Icon name="search" /></button>
      </form>
      <div className="header-tools">
        <label className="locale"><span className="sr-only">Idioma</span><select aria-label="Idioma" defaultValue="pt-BR"><option value="pt-BR">PT-BR</option></select></label>
        <Link className="header-control" href={user ? '/profile' : loginUrl(pathname)} onClick={event => {
          if (user || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          const { pathname, search, hash } = window.location;
          router.push(loginUrl(pathname + search + hash));
        }} aria-label={user ? 'Minha conta' : 'Entrar'}>
          <Icon name="user" /><span>{user ? 'Minha conta' : 'Entrar'}</span>
        </Link>
        <Link className="header-control cart-icon" href="/cart" aria-label={`Abrir carrinho, ${cartCount} itens`}><Icon name="bag" /><span className="cart-badge">{cartCount}</span></Link>
        <button className="header-control mobile-menu-toggle" type="button" aria-label={menu ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menu} aria-controls="market-navigation" onClick={() => setMenu(!menu)}><Icon name="menu" /></button>
      </div>
    </div>
    <nav id="market-navigation" className={`header-nav ${menu ? 'is-open' : ''}`} aria-label="Navegação principal" onKeyDown={event => { if (event.key === 'Escape') setMenu(false); }}>
      <div className="shell">
        <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} onClick={() => setMenu(false)}>Início</Link>
        <Link href="/products" aria-current={pathname === '/products' ? 'page' : undefined} onClick={() => setMenu(false)}>Categorias</Link>
        <Link href="/products?sort=offers" onClick={() => setMenu(false)}>Ofertas</Link>
        {user && <Link href="/orders" onClick={() => setMenu(false)}>Meus pedidos</Link>}
        {canSell && <Link href="/seller/products" onClick={() => setMenu(false)}>Meus anúncios</Link>}
        {user?.role === 'admin' && <Link href="/admin/seller-requests" onClick={() => setMenu(false)}>Solicitações</Link>}
        <Link className="seller-link" href={canSell ? '/sell' : '/seller/request'} onClick={() => setMenu(false)}><Icon name="storefront" size={17} />{canSell ? 'Anunciar produto' : 'Venda no Qatu'}</Link>
        {user && <button type="button" className="nav-exit" onClick={() => { logout(); setMenu(false); }}>Sair</button>}
      </div>
    </nav>
  </header>;
}
