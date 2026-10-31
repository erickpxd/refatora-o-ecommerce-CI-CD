'use client'

// Header View - MVVM Architecture
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthModalView from './AuthModalView';
import { useAuth } from '@/context/AuthContext';
import { AUTH_MODAL_EVENT } from '@/constants/events';

interface HeaderViewProps {
  onSearch?: (query: string) => void;
  cartCount?: number;
}

export default function HeaderView({ onSearch, cartCount = 0 }: HeaderViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(searchQuery);
    }
  };

  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleUserClick = () => {
    if (isAuthenticated) {
      // Se estiver logado, abre/fecha menu do usuário
      setShowUserMenu(!showUserMenu);
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  useEffect(() => {
    const handleExternalOpen = () => setIsAuthModalOpen(true);
    window.addEventListener(AUTH_MODAL_EVENT, handleExternalOpen);
    return () => window.removeEventListener(AUTH_MODAL_EVENT, handleExternalOpen);
  }, []);

  return (
    <>
      <header className="header">
        <div className="header-top">
          <div className="container">
            <div className="logo">
              <Link href="/">
                <img 
                  src="/Assets/LOGO.png" 
                  alt="Qatu Logo" 
                  width={150}
                  height={100}
                  style={{ objectFit: 'contain' }}
                />
              </Link>
            </div>
            <div className="search-bar">
              <input 
                type="text" 
                placeholder="Search for products..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleSearch}
              />
              <i className="fas fa-search"></i>
            </div>
            <div className="header-actions">
              <div className="user-menu-container">
                <div className="user-icon-container" onClick={handleUserClick} style={{ cursor: 'pointer' }}>
                  {isAuthenticated ? (
                    <div className="header-user-logged">
                      <i className="fas fa-user-circle" style={{ fontSize: '24px', color: '#555' }}></i>
                      <div className="header-user-info">
                        <span className="header-user-name">{user?.username}</span>
                        <span className="header-user-email">{user?.email}</span>
                      </div>
                      <i className="fas fa-chevron-down" style={{ fontSize: '12px', marginLeft: '5px' }}></i>
                    </div>
                  ) : (
                    <i className="fas fa-user" style={{ fontSize: '20px' }}></i>
                  )}
                </div>
                
                {isAuthenticated && showUserMenu && (
                  <div className="user-menu-dropdown">
                    <div className="user-menu-item">
                      <i className="fas fa-user"></i>
                      <span>{user?.username}</span>
                    </div>
                    <div className="user-menu-item">
                      <i className="fas fa-envelope"></i>
                      <span>{user?.email}</span>
                    </div>
                    <div className="user-menu-divider"></div>
                    <button className="user-menu-logout" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt"></i>
                      Sair
                    </button>
                  </div>
                )}
              </div>
              <div className="flag-dropdown">
                <img src="https://flagcdn.com/24x18/br.png" alt="BR" />
                <span>BR</span>
              </div>
              {(!user || user.role !== 'seller') && (
                <Link href="/seller/request" className="btn-secondary btn-compact" style={{ whiteSpace: 'nowrap' }}>
                  Quero ser vendedor
                </Link>
              )}
              <Link href="/sell" className="hidden md:inline-flex btn-primary btn-compact shadow-soft">
                Anunciar produto
              </Link>
              <Link href="/cart" className="cart-icon" aria-label="Abrir carrinho">
                <i className="fas fa-shopping-cart"></i>
                <span className="cart-badge">{cartCount}</span>
              </Link>
            </div>
          </div>
        </div>
        <nav className="navbar">
          <div className="container">
            <ul className="nav-links">
              <li><Link href="/">Home</Link></li>
              <li><Link href="/cart">Carrinho</Link></li>
              <li><Link href="/sell">Anunciar</Link></li>
              {(!user || user.role !== 'seller') && (
                <li><Link href="/seller/request">Quero ser vendedor</Link></li>
              )}
              {(user?.role === 'seller' || user?.role === 'admin') && (
                <li><Link href="/seller/products">Meus produtos</Link></li>
              )}
              {user?.role === 'admin' && (
                <li><Link href="/admin/seller-requests">Solicitações</Link></li>
              )}
              <li><Link href="/products/1">Produto destaque</Link></li>
            </ul>
          </div>
        </nav>
      </header>

      <AuthModalView
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
      
      {/* Overlay para fechar menu ao clicar fora */}
      {showUserMenu && (
        <div 
          className="user-menu-overlay" 
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </>
  );
}
