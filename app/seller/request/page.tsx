'use client'

import { useEffect, useState } from 'react';
import { sellerRequestService, SellerRequestStatus } from '@/services/sellerRequestService';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const MIN_REASON_LENGTH = 10;

export default function SellerRequestPage() {
  const { token, isAuthenticated, user } = useAuth();
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState<SellerRequestStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadMyRequest = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const req = await sellerRequestService.getMine(token);
      setStatus(req?.status ?? null);
      setReason('');
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar sua solicitação.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadMyRequest();
    }
  }, [token]);

  if (!isAuthenticated) {
    return (
      <div className="page-container">
        <div className="card">
          <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
            ← Voltar para home
          </Link>
          <h1>Faça login para solicitar</h1>
          <p>Você precisa estar autenticado para pedir acesso de vendedor.</p>
          <button className="btn-primary" onClick={() => router.push('/')}>Voltar para home</button>
        </div>
      </div>
    );
  }

  if (user?.role === 'seller') {
    return (
      <div className="page-container">
        <div className="card">
          <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
            ← Voltar para home
          </Link>
          <h1>Você já é vendedor</h1>
          <p>Acesse <Link href="/seller/products" className="link">Meus produtos</Link> para gerenciar seus anúncios.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await sellerRequestService.create(reason, token);
      setStatus(response.status);
      setSuccess('Solicitação enviada! Aguardando revisão do admin.');
      setReason('');
    } catch (err: any) {
      setError(err.message || 'Erro ao enviar solicitação.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await sellerRequestService.cancelMine(token);
      setStatus(null);
      setSuccess('Solicitação cancelada.');
    } catch (err: any) {
      setError(err.message || 'Erro ao cancelar.');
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
        <p className="eyebrow">Solicitar permissão de vendedor</p>
        <h1>Quero vender na Qatu</h1>
        <p className="muted">
          Conte rapidamente o que você pretende vender. Um admin irá revisar sua solicitação.
        </p>

        {status && (
          <div className={`badge status-${status.toLowerCase()}`}>
            Status: {status}
          </div>
        )}

        {!status && (
          <div className="form-group">
            <label>Justificativa</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Quero vender acessórios personalizados..."
              rows={4}
            />
            <small className="muted">
              Mínimo {MIN_REASON_LENGTH} caracteres. ({reason.trim().length}/{MIN_REASON_LENGTH})
            </small>
          </div>
        )}

        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <div className="actions-row">
          {!status && (
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={loading || reason.trim().length < MIN_REASON_LENGTH}
            >
              {loading ? 'Enviando...' : 'Enviar solicitação'}
            </button>
          )}
          {status === 'PENDING' && (
            <button className="btn-secondary" onClick={handleCancel} disabled={loading}>
              Cancelar solicitação
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
