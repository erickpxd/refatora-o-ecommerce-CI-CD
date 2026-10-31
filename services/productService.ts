// Product Service - Comunicação com API Backend
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:3000');

export interface ProductFromAPI {
  id: string;
  name: string;
  description: string;
  price: number;
  amount: number;
  category: string;
  avaliation: number;
  imageUrl?: string;
}

export interface ProductWithImage extends ProductFromAPI {
  image: string; // Imagem mockada baseada no ID ou nome
}

export interface ProductOwner {
  username?: string;
  email?: string;
}

export const PLACEHOLDER_IMAGE =
  'https://placehold.co/600x600/0a0a0a/f4f4f4?text=Sem+Imagem';

export interface ProductComment {
  id: string;
  content: string;
  createdAt: string;
  author: string;
}

export interface ProductDetail extends ProductWithImage {
  owner?: ProductOwner;
  comments: ProductComment[];
}

export interface AverageRatingResponse {
  average: number;
  total: number;
}

export interface ProductQueryParams {
  page?: number;
  pageSize?: number;
  category?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  priceMin?: number;
  priceMax?: number;
}

export interface CreateProductPayload {
  name: string;
  description: string;
  price: number;
  amount: number;
  category: string;
  imageUrl: string;
  avaliation?: number;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;

export interface CreateCommentPayload {
  content: string;
}

export interface CreateRatingPayload {
  rating: number;
}

const authHeaders = (token?: string) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const productService = {
  /**
   * Busca produtos da API com paginação e filtros
   */
  async getAllProducts(params: ProductQueryParams = {}): Promise<ProductFromAPI[]> {
    const normalizedCategory = params.category?.toUpperCase();

    const queryParams = new URLSearchParams({
      page: String(params.page || 1),
      pageSize: String(params.pageSize || 10),
    });

    if (normalizedCategory) queryParams.append('category', normalizedCategory);
    if (params.search) queryParams.append('search', params.search);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    if (params.priceMin !== undefined) queryParams.append('priceMin', String(params.priceMin));
    if (params.priceMax !== undefined) queryParams.append('priceMax', String(params.priceMax));

    const response = await fetch(`${API_URL}/products/all?${queryParams}`, {
      method: 'GET',
      headers: authHeaders(),
    });

    if (!response.ok) {
      let message = 'Erro ao buscar produtos';
      try {
        const error = await response.json();
        message = error.message || message;
      } catch (_) {
        // response não era JSON - mantém mensagem padrão
      }
      throw new Error(message);
    }

    return await response.json();
  },

  async getProductById(productId: string | number): Promise<ProductDetail> {
    const response = await fetch(`${API_URL}/products/${productId}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Produto não encontrado');
    }

    const product = await response.json();
    const comments = (product.comments || []).map((comment: any) => ({
      id: comment.id?.toString() ?? crypto.randomUUID(),
      content: comment.comment ?? comment.content ?? '',
      createdAt: comment.created_at ?? comment.createdAt ?? new Date().toISOString(),
      author: comment.user?.username ?? 'Cliente',
    }));

    const normalizedPrice = typeof product.price === 'number'
      ? product.price
      : Number(product.price ?? 0);

    return {
      id: product.id?.toString() ?? String(productId),
      name: product.name,
      description: product.description,
      price: normalizedPrice,
      amount: product.amount,
      category: product.category,
      avaliation: product.avaliation,
      image: product.imageUrl || PLACEHOLDER_IMAGE,
      owner: product.user,
      comments,
    };
  },

  async getMyProducts(token: string): Promise<ProductFromAPI[]> {
    const response = await fetch(`${API_URL}/products/my`, {
      headers: authHeaders(token),
    });

    if (!response.ok) {
      let message = 'Erro ao buscar seus produtos';
      try {
        const error = await response.json();
        message = error.message || message;
      } catch (_) {
        // ignore
      }
      throw new Error(message);
    }

    return await response.json();
  },

  async createProduct(payload: CreateProductPayload, token: string) {
    const payloadWithDefaults = {
      ...payload,
      avaliation: payload.avaliation ?? 0,
    };

    const response = await fetch(`${API_URL}/products/create`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payloadWithDefaults),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao criar produto');
    }

    return await response.json();
  },

  async updateProduct(productId: string | number, payload: UpdateProductPayload, token: string) {
    const payloadWithDefaults = {
      ...payload,
      ...(payload.avaliation === undefined ? { avaliation: 0 } : {}),
    };

    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payloadWithDefaults),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao atualizar produto');
    }

    return await response.json();
  },

  async deleteProduct(productId: string | number, token: string) {
    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });

    if (!response.ok) {
      let message = 'Erro ao remover produto';
      try {
        const error = await response.json();
        message = error.message || message;
      } catch (_) {
        // ignore
      }
      throw new Error(message);
    }
  },

  async addComment(productId: string | number, payload: CreateCommentPayload, token: string) {
    const response = await fetch(`${API_URL}/products/${productId}/comments`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao enviar comentário');
    }

    return await response.json();
  },

  async addRating(productId: string | number, payload: CreateRatingPayload, token: string) {
    const response = await fetch(`${API_URL}/products/${productId}/ratings`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao enviar avaliação');
    }

    return await response.json();
  },

  async getAverageRating(productId: string | number): Promise<AverageRatingResponse> {
    const response = await fetch(`${API_URL}/products/${productId}/ratings/average`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao buscar média de avaliações');
    }

    return await response.json();
  },
};

/**
 * Adiciona imagem mockada aos produtos da API
 */
export const enrichProductWithImage = (product: ProductFromAPI): ProductWithImage => {
  return {
    ...product,
    image: product.imageUrl || PLACEHOLDER_IMAGE,
  };
};
