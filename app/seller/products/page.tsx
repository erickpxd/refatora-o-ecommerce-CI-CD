'use client'

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { productService, ProductFromAPI, PLACEHOLDER_IMAGE } from '@/services/productService';
import { useRouter } from 'next/navigation';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

export default function SellerProductsPage() {
  const { token, user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<ProductFromAPI[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSeller = user?.role === 'seller' || user?.role === 'admin';

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await productService.getMyProducts(token);
      setProducts(list);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar produtos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && isSeller) {
      load();
    }
  }, [token, isSeller]);

  if (!isAuthenticated) {
    return (
      <div className="page-container">
        <div className="card">
          <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
            ← Voltar para home
          </Link>
          <h1>Faça login</h1>
          <p>Você precisa estar logado para gerenciar produtos.</p>
          <button className="btn-primary" onClick={() => router.push('/')}>Voltar</button>
        </div>
      </div>
    );
  }

  if (!isSeller) {
    return (
      <div className="page-container">
        <div className="card">
          <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
            ← Voltar para home
          </Link>
          <h1>Acesso restrito</h1>
          <p>Somente vendedores ou administradores podem acessar.</p>
          <Link href="/seller/request" className="btn-primary">Quero ser vendedor</Link>
        </div>
      </div>
    );
  }

  const handleDelete = async (id: string) => {
    if (!token) return;
    if (!confirm('Deseja remover este produto?')) return;
    setLoading(true);
    setError(null);
    try {
      await productService.deleteProduct(id, token);
      await load();
      window.dispatchEvent(new Event(PRODUCTS_UPDATED_EVENT));
    } catch (err: any) {
      setError(err.message || 'Erro ao remover produto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
          ← Voltar para home
        </Link>
        <p className="eyebrow">Painel do vendedor</p>
        <div className="header-row">
          <h1>Meus produtos</h1>
          <Link href="/sell" className="btn-primary">+ Novo produto</Link>
        </div>

        {error && <div className="alert error">{error}</div>}
        {loading && <p className="muted">Carregando...</p>}

        <div className="products-admin-grid">
          {products.map((p) => (
            <div key={p.id} className="product-admin-card">
              <img src={p.imageUrl || PLACEHOLDER_IMAGE} alt={p.name} />
              <div className="product-admin-info">
                <p className="muted">{p.category}</p>
                <h3>{p.name}</h3>
                <p className="muted">R$ {Number(p.price).toFixed(2)}</p>
              </div>
              <div className="actions-row">
                <Link href={`/products/${p.id}/edit`} className="btn-secondary">Editar</Link>
                <button className="btn-danger" onClick={() => handleDelete(p.id)} disabled={loading}>
                  Excluir
                </button>
              </div>
            </div>
          ))}
          {!loading && products.length === 0 && <p className="muted">Nenhum produto cadastrado.</p>}
        </div>
      </div>
    </div>
  );
}
