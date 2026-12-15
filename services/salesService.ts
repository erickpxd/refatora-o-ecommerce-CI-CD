// Sales Service - fluxo de compra
import { API_URL, protectedFetch } from './api';

export interface PurchaseItem {
  productId: number | string;
  quantity: number;
}

const authHeaders = (token?: string) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const parseJsonSafe = async (response: Response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (_) {
    return null;
  }
};

export const salesService = {
  async purchase(items: PurchaseItem[], token: string) {
    const payload = {
      products: items.map((i) => ({
        productId: Number(i.productId),
        quantity: i.quantity,
      })),
    };

    const response = await protectedFetch(`${API_URL}/sales/purchase`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = (await parseJsonSafe(response)) || {};
      throw new Error(err.message || 'Erro ao processar compra');
    }

    return await parseJsonSafe(response);
  },
};

export interface Purchase {
  id: string;
  sellerName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  products: { productId: string; productName: string; productPrice: number; quantity: number }[];
}

export async function getPurchases(token: string, signal?: AbortSignal): Promise<Purchase[]> {
  const response = await protectedFetch(`${API_URL}/sales/my-purchases`, { headers: authHeaders(token), signal });
  if (!response.ok) throw new Error('Não foi possível carregar seus pedidos.');
  return response.json();
}
