'use client'

import { ProductImage, money } from '@/components/market';
import { categoryLabel } from '@/models/categoryModel';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { sellerRequestService, sellerStatusLabels, SellerRequest, SellerRequestStatus } from '@/services/sellerRequestService';
import { productService, ProductFromAPI } from '@/services/productService';
import Link from 'next/link';

export default function AdminSellerRequestsPage() {
  const { token, user } = useAuth();
  const [requests, setRequests] = useState<SellerRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<SellerRequestStatus | ''>('');
  const [products, setProducts] = useState<ProductFromAPI[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const isAdmin = user?.role === 'admin';

  const loadRequests = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await sellerRequestService.listAll(token, statusFilter || undefined);
      setRequests(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar solicitações.');
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter]);

  const loadProducts = useCallback(async () => {
    if (!token) return;
    try {
      const list = await productService.getAllProducts({ page: 1, pageSize: 50 });
      setProducts(list);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    if (token && isAdmin) {
      loadRequests();
      loadProducts();
    }
  }, [token, isAdmin, loadRequests, loadProducts]);

  const handleDecision = async (id: string, decision: 'APPROVED' | 'REJECTED') => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await sellerRequestService.review(id, decision, notes[id] ?? '', token);
      setNotes(previous => ({ ...previous, [id]: '' }));
      await loadRequests();
    } catch (err: any) {
      setError(err.message || 'Erro ao revisar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <p className="eyebrow">Admin</p>
        <h1>Solicitações de vendedor</h1>
        <div className="filters-row">
          <label>
            Status:
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as SellerRequestStatus | '')}>
              <option value="">Todos</option>
              <option value="PENDING">Pendente</option>
              <option value="APPROVED">Aprovado</option>
              <option value="REJECTED">Rejeitado</option>
            </select>
          </label>
        </div>

        {error && <div className="alert error" role="alert">{error}</div>}
        {loading && <p className="muted" role="status">Carregando…</p>}

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <p className="muted">Produtos na amostra</p>
            <h3>{products.length}</h3>
          </div>
          <div className="dashboard-card">
            <p className="muted">Solicitações pendentes</p>
            <h3>{requests.filter((r) => r.status === 'PENDING').length}</h3>
          </div>
          <div className="dashboard-card">
            <p className="muted">Categorias listadas</p>
            <h3>{new Set(products.map((p) => p.category)).size}</h3>
          </div>
        </div>

        <div className="requests-grid">
          {requests.map((req) => (
            <div key={req.id} className="request-card">
              <div className={`badge status-${req.status.toLowerCase()}`}>{sellerStatusLabels[req.status]}</div>
              <p className="muted">Usuário: {req.user?.username} ({req.user?.email})</p>
              <p><strong>Motivo:</strong> {req.reason}</p>
              {req.admin_notes && <p><strong>Notas:</strong> {req.admin_notes}</p>}

              {req.status === 'PENDING' && (
                <>
                  <textarea
                    aria-label={`Notas para o solicitante ${req.user?.username ?? req.id}`}
                    value={notes[req.id] ?? ''}
                    onChange={(e) => setNotes(previous => ({ ...previous, [req.id]: e.target.value }))}
                    placeholder="Notas para o solicitante (opcional)"
                    rows={3}
                  />
                  <div className="actions-row">
                    <button className="btn-primary" onClick={() => handleDecision(req.id, 'APPROVED')} disabled={loading}>
                      Aprovar
                    </button>
                    <button className="btn-secondary" onClick={() => handleDecision(req.id, 'REJECTED')} disabled={loading}>
                      Rejeitar
                    </button>
                  </div>
                </>
              )}
            </div>
            ))}

            {!loading && requests.length === 0 && (
            <p className="muted">Nenhuma solicitação encontrada.</p>
            )}
        </div>

        <div className="admin-products">
          <div className="header-row" style={{ marginTop: '24px' }}>
            <h2>Produtos cadastrados</h2>
            <Link href="/seller/products" className="btn-secondary btn-compact">Ver painel do vendedor</Link>
          </div>
          <div className="products-admin-grid">
            {products.map((p) => (
              <div key={p.id} className="product-admin-card">
                <div className="admin-media"><ProductImage src={p.imageUrl} name={p.name} /></div>
                <div className="product-admin-info">
                  <p className="muted">{categoryLabel(p.category)}</p>
                  <h3>{p.name}</h3>
                  <p className="muted">{money(p.price)}</p>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <p className="muted" style={{ gridColumn: '1 / -1' }}>Nenhum produto encontrado.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
