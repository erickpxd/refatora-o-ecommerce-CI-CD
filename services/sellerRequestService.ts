// Seller Request Service - fluxo de solicitação de vendedor e revisão
import { API_URL, protectedFetch } from './api';

export type SellerRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export const sellerStatusLabels: Record<SellerRequestStatus, string> = {
  PENDING: 'Pendente', APPROVED: 'Aprovada', REJECTED: 'Recusada',
};

const parseJsonSafe = async (response: Response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (_) {
    return null;
  }
};

const authHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

export interface SellerRequest {
  id: string;
  user_id: string;
  status: SellerRequestStatus;
  reason: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  user?: {
    username: string;
    email: string;
  };
}

export type SellerRequestDecision = 'APPROVED' | 'REJECTED';

export const sellerRequestService = {
  async create(reason: string, token: string): Promise<SellerRequest> {
    const response = await protectedFetch(`${API_URL}/seller-requests`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ reason }),
    });

    if (!response.ok) {
      const error = await parseJsonSafe(response) || {};
      throw new Error(error.message || 'Erro ao enviar solicitação.');
    }
    const data = await parseJsonSafe(response);
    if (!data) {
      throw new Error('Resposta vazia da API ao enviar solicitação.');
    }
    return data;
  },

  async getMine(token: string): Promise<SellerRequest | null> {
    const response = await protectedFetch(`${API_URL}/seller-requests/my-request`, {
      headers: authHeaders(token),
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      const error = await parseJsonSafe(response) || {};
      throw new Error(error.message || 'Erro ao carregar sua solicitação.');
    }
    return (await parseJsonSafe(response)) as SellerRequest | null;
  },

  async cancelMine(token: string): Promise<void> {
    const response = await protectedFetch(`${API_URL}/seller-requests/my-request`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
    if (!response.ok) {
      const error = await parseJsonSafe(response) || {};
      throw new Error(error.message || 'Erro ao cancelar solicitação.');
    }
  },

  async listAll(token: string, status?: SellerRequestStatus): Promise<SellerRequest[]> {
    const query = status ? `?status=${status}` : '';
    const response = await protectedFetch(`${API_URL}/seller-requests${query}`, {
      headers: authHeaders(token),
    });
    if (!response.ok) {
      const error = await parseJsonSafe(response) || {};
      throw new Error(error.message || 'Erro ao carregar solicitações.');
    }
    return (await parseJsonSafe(response)) as SellerRequest[] || [];
  },

  async review(
    id: string | number,
    decision: SellerRequestDecision,
    admin_notes: string,
    token: string
  ): Promise<SellerRequest> {
    const payload = { status: decision, admin_notes };
    const response = await protectedFetch(`${API_URL}/seller-requests/${id}/review`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const error = await parseJsonSafe(response) || {};
      throw new Error(error.message || 'Erro ao revisar solicitação.');
    }
    const data = await parseJsonSafe(response);
    if (!data) {
      throw new Error('Resposta vazia da API ao revisar solicitação.');
    }
    return data;
  },
};
