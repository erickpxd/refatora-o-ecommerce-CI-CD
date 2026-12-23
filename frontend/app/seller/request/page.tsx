'use client'

import { useCallback, useEffect, useState } from 'react';
import { sellerRequestService, sellerStatusLabels, SellerRequestStatus } from '@/services/sellerRequestService';
import { useAuth } from '@/context/AuthContext';
import { loginUrl } from '@/services/session';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const MIN_REASON_LENGTH = 20;

export default function SellerRequestPage() {
  const { token, user, logout } = useAuth();
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState<SellerRequestStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadMyRequest = useCallback(async () => {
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
  }, [token]);

  useEffect(() => {
    if (token && user?.role === 'user') {
      loadMyRequest();
    }
  }, [token, user?.role, loadMyRequest]);

  if (user?.role === 'seller' || user?.role === 'admin') {
    return (
      <div className="page-container">
        <div className="card">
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
      setSuccess('Solicitação enviada. Aguarde a revisão.');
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
        <p className="eyebrow">Solicitar permissão de vendedor</p>
        <h1>Quero vender no Qatu</h1>
        <p className="muted">
          Conte rapidamente o que você pretende vender. Nossa equipe vai revisar sua solicitação.
        </p>

        {status && (
          <div className={`badge status-${status.toLowerCase()}`}>
            {sellerStatusLabels[status]}
          </div>
        )}

        {(!status || status === 'REJECTED') && (
          <div className="form-group">
            <label htmlFor="seller-reason">Justificativa</label>
            <textarea
              id="seller-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Quero vender acessórios personalizados..."
              rows={4}
              maxLength={500}
            />
            <small className="muted">
              Mínimo {MIN_REASON_LENGTH} caracteres. ({reason.trim().length}/{MIN_REASON_LENGTH})
            </small>
          </div>
        )}

        {error && <div className="alert error" role="alert">{error}</div>}
        {success && <div className="alert success" role="status">{success}</div>}

        <div className="actions-row">
          {(!status || status === 'REJECTED') && (
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={loading || reason.trim().length < MIN_REASON_LENGTH}
            >
              {loading ? 'Enviando...' : 'Enviar solicitação'}
            </button>
          )}
          {status === 'APPROVED' && (
            <button className="btn-primary" type="button" onClick={() => { logout(); router.replace(loginUrl('/seller/products')); }}>
              Entrar novamente para vender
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
