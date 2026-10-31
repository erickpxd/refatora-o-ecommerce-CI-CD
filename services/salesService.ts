// Sales Service - fluxo de compra
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:3000');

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

    const response = await fetch(`${API_URL}/sales/purchase`, {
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
