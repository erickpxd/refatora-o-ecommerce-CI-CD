'use client'

import { ProductImage, money } from '@/components/market';
import { categoryLabel } from '@/models/categoryModel';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { productService, ProductFromAPI } from '@/services/productService';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

export default function SellerProductsPage() {
  const { token, user } = useAuth();
  const [products, setProducts] = useState<ProductFromAPI[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSeller = user?.role === 'seller' || user?.role === 'admin';

  const load = useCallback(async () => {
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
  }, [token]);

  useEffect(() => {
    if (token && isSeller) {
      load();
    }
  }, [token, isSeller, load]);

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
        <p className="eyebrow">Painel do vendedor</p>
        <div className="header-row">
          <h1>Meus anúncios</h1>
          <Link href="/sell" className="btn-primary">+ Novo produto</Link>
        </div>

        {error && <div className="alert error" role="alert">{error}</div>}
        {loading && <p className="muted" role="status">Carregando…</p>}

        <div className="products-admin-grid">
          {products.map((p) => (
            <div key={p.id} className="product-admin-card">
              <div className="admin-media"><ProductImage src={p.imageUrl} name={p.name} /></div>
              <div className="product-admin-info">
                <p className="muted">{categoryLabel(p.category)}</p>
                <h3>{p.name}</h3>
                <p className="muted">{money(p.price)}</p>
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
