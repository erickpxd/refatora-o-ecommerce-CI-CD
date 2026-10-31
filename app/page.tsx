'use client'

// Main Page - MVVM Architecture
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import HeaderView from '@/views/HeaderView';
import FooterView from '@/views/FooterView';
import CategoryView from '@/views/CategoryView';
import ProductView from '@/views/ProductView';
import { useProductViewModel } from '@/viewModels/productViewModel';
import { useCategoryViewModel } from '@/viewModels/categoryViewModel';
import { useCartViewModel } from '@/viewModels/cartViewModel';
import { useAuth } from '@/context/AuthContext';
import { AUTH_MODAL_EVENT } from '@/constants/events';

export default function Home() {
  const newCheckoutEnabled = process.env.NEXT_PUBLIC_FEATURE_NEW_CHECKOUT === 'true';
  // ViewModels (lógica de apresentação)
  const { 
    filteredProducts, 
    searchProducts, 
    filterByCategory, 
    loading,
    error,
    clearFilters
  } = useProductViewModel();
  const { categories, selectCategory } = useCategoryViewModel();
  const cart = useCartViewModel();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0);
  const indicatorCount = useMemo(() => (
    filteredProducts.length > 0 ? Math.min(filteredProducts.length, 5) : 1
  ), [filteredProducts.length]);
  const featuredProduct = useMemo(() => {
    if (!filteredProducts.length) return null;
    const safeIndex = currentCarouselIndex % filteredProducts.length;
    return filteredProducts[safeIndex];
  }, [filteredProducts, currentCarouselIndex]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warning' | 'info'; message: string } | null>(null);

  useEffect(() => {
    if (indicatorCount <= 1) {
      setCurrentCarouselIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setCurrentCarouselIndex((prev) => (prev + 1) % indicatorCount);
    }, 5000);
    return () => clearInterval(interval);
  }, [indicatorCount]);

  useEffect(() => {
    if (currentCarouselIndex >= indicatorCount) {
      setCurrentCarouselIndex(0);
    }
  }, [indicatorCount, currentCarouselIndex]);

  const handleSearch = (query: string) => {
    searchProducts(query);
  };

  const handleCategoryClick = (categoryId: number) => {
    const category = selectCategory(categoryId);
    if (category) {
      filterByCategory(category.value);
    }
  };

  const openAuthModal = () => window.dispatchEvent(new Event(AUTH_MODAL_EVENT));

  const showFeedback = (type: 'success' | 'warning' | 'info', message: string) => {
    setFeedback({ type, message });
  };

  const requireAuth = (message: string, onSuccess?: () => void) => {
    if (!isAuthenticated) {
      showFeedback('warning', message);
      openAuthModal();
      return false;
    }
    onSuccess?.();
    return true;
  };

  const handleAddToCart = (product: (typeof filteredProducts)[number]) => {
    if (!requireAuth('Faça login para adicionar produtos ao carrinho.')) {
      return;
    }
    if (product.amount !== undefined && product.amount <= 0) {
      showFeedback('warning', 'Produto sem estoque no momento.');
      return;
    }
    cart.addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      amount: product.amount,
    });
    showFeedback('success', `${product.name} foi adicionado ao carrinho.`);
  };

  const viewFeaturedProduct = () => {
    if (!featuredProduct) {
      showFeedback('info', 'Produtos ainda estão carregando. Tente novamente em instantes.');
      return;
    }
    router.push(`/products/${featuredProduct.id}`);
  };

  const goToSellPage = () => {
    requireAuth('Entre na sua conta para anunciar um produto.', () => router.push('/sell'));
  };

  const handleCarouselIndicator = (index: number) => {
    setCurrentCarouselIndex(index);
  };

  const navigateProducts = (direction: 'prev' | 'next') => {
    if (indicatorCount <= 1) return;
    if (direction === 'next') {
      setCurrentCarouselIndex((prev) => (prev + 1) % indicatorCount);
    } else {
      setCurrentCarouselIndex((prev) => (prev - 1 + indicatorCount) % indicatorCount);
    }
  };


  return (
    <main>
      {newCheckoutEnabled && (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm py-2 px-4 text-center">
          Nova experiência de checkout em teste — envie feedback!
        </div>
      )}
      {feedback && (
        <div className={`feedback-banner feedback-${feedback.type}`}>
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} aria-label="Fechar aviso">
            &times;
          </button>
        </div>
      )}
      <HeaderView onSearch={handleSearch} cartCount={cart.itemCount} />

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-banners">
            <div className="banner banner-primary">
              <div className="banner-content">
                <h2>Destaque do dia</h2>
                <p className="banner-price">Veja aqui em baixo</p>
                <p className="banner-subtitle">Anuncie seu produto</p>
                <p className="banner-highlight">Aprovação rapida</p>
                <div className="flex gap-3">
                  <button className="btn-shop" onClick={viewFeaturedProduct} disabled={!featuredProduct}>
                    Ver produto
                  </button>
                  <button className="btn-shop-secondary" onClick={goToSellPage}>
                    Quero anunciar
                  </button>
                </div>
              </div>
              <div className="banner-image">
                <img 
                  src="https://imgs.search.brave.com/gSAGC5vWenLlh5FVPLogbIeCBBHp8gj9feH-rZrYbhA/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9zdGF0/aWMudmVjdGVlenku/Y29tL3N5c3RlbS9y/ZXNvdXJjZXMvdGh1/bWJuYWlscy8wNDYv/NDYyLzg0MS9zbWFs/bC9zbWlsaW5nLXdv/bWFuLWdpdmluZy10/aHVtYnMtdXAtb24t/dHJhbnNwYXJlbnQt/YmFja2dyb3VuZC1w/bmcucG5n" 
                  alt="Veja nosso destaque do dia" 
                  width={300}
                  height={300}
                  style={{ objectFit: 'contain' }}
                  loading="lazy"
                />
              </div>
            </div>
            <div className="banner banner-secondary">
              <div className="sale-badge">SALE 50% OFF</div>
              <img 
                src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80" 
                alt="Product promotion" 
                width={400}
                height={400}
                style={{ objectFit: 'cover' }}
                loading="lazy"
              />
            </div>
          </div>
          <div className="carousel-indicators">
            {Array.from({ length: indicatorCount }).map((_, index) => (
              <span
                key={index}
                className={`indicator ${currentCarouselIndex === index ? 'active' : ''}`}
                onClick={() => handleCarouselIndicator(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="popular-categories">
        <div className="container">
          <div className="section-header">
            <h2>Explore Popular Categories</h2>
            <a href="#" className="view-all">View All</a>
          </div>
          <div className="categories-grid">
            {categories.map((category) => (
              <CategoryView
                key={category.id}
                category={category}
                onClick={handleCategoryClick}
              />
            ))}
          </div>
          <div className="filters-row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn-secondary" onClick={() => clearFilters()}>
              Limpar filtros
            </button>
          </div>
        </div>
      </section>

      {/* Core Products */}
      <section className="core-products">
        <div className="container">
          <div className="section-header">
            <h2>The core products</h2>
            <div className="navigation-arrows">
              <button className="arrow-btn" onClick={() => navigateProducts('prev')}>
                <i className="fas fa-chevron-left"></i>
              </button>
              <button className="arrow-btn" onClick={() => navigateProducts('next')}>
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
          
          {/* Loading State */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#2196F3' }}></i>
              <p>Carregando produtos da API...</p>
              <small style={{ color: '#666' }}>
                📊 Verifique a aba Network no DevTools para rastrear a requisição
              </small>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div style={{ 
              textAlign: 'center', 
              padding: '2rem',
              backgroundColor: '#ffebee',
              borderRadius: '8px',
              margin: '1rem 0'
            }}>
              <i className="fas fa-exclamation-triangle" style={{ fontSize: '2rem', color: '#f44336' }}></i>
              <p style={{ color: '#f44336', marginTop: '1rem' }}>Erro: {error}</p>
              <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
                Verifique se o backend está rodando em http://localhost:3000 e se a API está acessível.
              </p>
            </div>
          )}

          {/* Products Grid */}
          {!loading && (
            <div className="products-grid">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <ProductView
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                  />
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', gridColumn: '1 / -1' }}>
                  <p>Nenhum produto encontrado</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <FooterView />
    </main>
  );
}
