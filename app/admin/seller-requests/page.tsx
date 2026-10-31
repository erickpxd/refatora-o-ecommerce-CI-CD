'use client'

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { sellerRequestService, SellerRequest, SellerRequestStatus } from '@/services/sellerRequestService';
import { productService, ProductFromAPI } from '@/services/productService';
import Link from 'next/link';

export default function AdminSellerRequestsPage() {
  const { token, user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState<SellerRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<SellerRequestStatus | ''>('');
  const [products, setProducts] = useState<ProductFromAPI[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const isAdmin = user?.role === 'admin';

  const loadRequests = async () => {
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
  };

  const loadProducts = async () => {
    if (!token) return;
    try {
      const list = await productService.getAllProducts({ page: 1, pageSize: 50 });
      setProducts(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token && isAdmin) {
      loadRequests();
      loadProducts();
    }
  }, [token, isAdmin, statusFilter]);

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="page-container">
        <div className="card">
          <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
            ← Voltar para home
          </Link>
          <h1>Acesso restrito</h1>
          <p>Esta página é exclusiva para administradores.</p>
          <button className="btn-primary" onClick={() => router.push('/')}>Voltar</button>
        </div>
      </div>
    );
  }

  const handleDecision = async (id: string, decision: 'APPROVED' | 'REJECTED') => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await sellerRequestService.review(id, decision, note, token);
      setNote('');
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
        <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
          ← Voltar para home
        </Link>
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

        {error && <div className="alert error">{error}</div>}
        {loading && <p className="muted">Carregando...</p>}

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <p className="muted">Total de produtos</p>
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
              <div className={`badge status-${req.status.toLowerCase()}`}>{req.status}</div>
              <p className="muted">Usuário: {req.user?.username} ({req.user?.email})</p>
              <p><strong>Motivo:</strong> {req.reason}</p>
              {req.admin_notes && <p><strong>Notas:</strong> {req.admin_notes}</p>}

              {req.status === 'PENDING' && (
                <>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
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
                <img src={p.imageUrl || 'https://placehold.co/400x300/0a0a0a/f4f4f4?text=Sem+Imagem'} alt={p.name} />
                <div className="product-admin-info">
                  <p className="muted">{p.category}</p>
                  <h3>{p.name}</h3>
                  <p className="muted">R$ {Number(p.price).toFixed(2)}</p>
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
