import { INestApplication } from '@nestjs/common';
import request, { Response } from 'supertest';
import { ProductCreationDto } from '../../builders/product.builder';

/**
 * Helper para requisições HTTP em testes E2E.
 * Abstrai lógica comum de requisições HTTP e autenticação.
 * 
 * @example
 * ```typescript
 * const httpClient = new HttpClientHelper(app);
 * const response = await httpClient.createProduct(token, productData);
 * ```
 */
export class HttpClientHelper {
    constructor(private app: INestApplication) { }

    /**
     * Retorna o servidor HTTP da aplicação
     */
    private getServer() {
        return this.app.getHttpServer();
    }

    /**
     * Cria uma requisição autenticada com Bearer token
     */
    authenticatedRequest(token: string, method: 'get' | 'post' | 'put' | 'delete' = 'get') {
        return request(this.getServer())[method]('').set('Authorization', `Bearer ${token}`);
    }

    // ============ AUTH ENDPOINTS ============

    /**
     * Faz signup de um novo usuário
     */
    async signup(data: { username: string; email: string; password: string }): Promise<Response> {
        return request(this.getServer()).post('/auth/signup').send(data);
    }

    /**
     * Faz signin de um usuário
     */
    async signin(data: { email: string; password: string }): Promise<Response> {
        return request(this.getServer()).post('/auth/signin').send(data);
    }

    // ============ PRODUCT ENDPOINTS ============

    /**
     * Cria um produto (requer autenticação)
     */
    async createProduct(token: string, data: ProductCreationDto): Promise<Response> {
        return request(this.getServer())
            .post('/products/create')
            .set('Authorization', `Bearer ${token}`)
            .send(data);
    }

    /**
     * Lista todos os produtos
     */
    async listProducts(params?: {
        category?: string;
        search?: string;
        page?: number;
        pageSize?: number;
    }): Promise<Response> {
        let url = '/products/all';

        if (params) {
            const queryParams = new URLSearchParams();
            if (params.category) queryParams.append('category', params.category);
            if (params.search) queryParams.append('search', params.search);
            if (params.page) queryParams.append('page', params.page.toString());
            if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());

            const query = queryParams.toString();
            if (query) url += `?${query}`;
        }

        return request(this.getServer()).get(url);
    }

    /**
     * Obtém um produto por ID
     */
    async getProduct(id: number): Promise<Response> {
        return request(this.getServer()).get(`/products/${id}`);
    }

    /**
     * Atualiza um produto (requer autenticação e ownership)
     */
    async updateProduct(
        token: string,
        id: number,
        data: Partial<ProductCreationDto>
    ): Promise<Response> {
        return request(this.getServer())
            .put(`/products/${id}`)
            .set('Authorization', `Bearer ${token}`)
            .send(data);
    }

    /**
     * Deleta um produto (soft delete, requer autenticação e ownership)
     */
    async deleteProduct(token: string, id: number): Promise<Response> {
        return request(this.getServer())
            .delete(`/products/${id}`)
            .set('Authorization', `Bearer ${token}`);
    }

    // ============ USER ENDPOINTS ============

    /**
     * Obtém perfil do usuário autenticado
     */
    async getMyProfile(token: string): Promise<Response> {
        return request(this.getServer())
            .get('/users/me')
            .set('Authorization', `Bearer ${token}`);
    }

    // ============ MESSAGE ENDPOINTS ============

    /**
     * Envia uma mensagem
     */
    async sendMessage(token: string, data: { content: string; senderId: number; receiverId: number }): Promise<Response> {
        return request(this.getServer())
            .post('/messages')
            .set('Authorization', `Bearer ${token}`)
            .send(data);
    }

    /**
     * Obtém conversa entre dois usuários
     */
    async getConversation(token: string, userId: string, withUserId: string): Promise<Response> {
        return request(this.getServer())
            .get(`/messages/conversation?userId=${userId}&withUserId=${withUserId}`)
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Obtém mensagem por ID
     */
    async getMessageById(token: string, id: string): Promise<Response> {
        return request(this.getServer())
            .get(`/messages/${id}`)
            .set('Authorization', `Bearer ${token}`);
    }

    // ============ SELLER REQUEST ENDPOINTS ============

    /**
     * Cria uma solicitação de vendedor
     */
    async createSellerRequest(token: string, data: { reason: string }): Promise<Response> {
        return request(this.getServer())
            .post('/seller-requests')
            .set('Authorization', `Bearer ${token}`)
            .send(data);
    }

    /**
     * Obtém minha solicitação de vendedor
     */
    async getMySellerRequest(token: string): Promise<Response> {
        return request(this.getServer())
            .get('/seller-requests/my-request')
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Cancela minha solicitação de vendedor
     */
    async cancelSellerRequest(token: string): Promise<Response> {
        return request(this.getServer())
            .delete('/seller-requests/my-request')
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Lista todas as solicitações de vendedor (admin)
     */
    async getAllSellerRequests(token: string, status?: string): Promise<Response> {
        let url = '/seller-requests';
        if (status) url += `?status=${status}`;
        return request(this.getServer())
            .get(url)
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Obtém solicitação de vendedor por ID (admin)
     */
    async getSellerRequestById(token: string, id: number): Promise<Response> {
        return request(this.getServer())
            .get(`/seller-requests/${id}`)
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Revisa uma solicitação de vendedor (admin)
     */
    async reviewSellerRequest(
        token: string,
        id: number,
        data: { status: 'APPROVED' | 'REJECTED'; admin_notes?: string }
    ): Promise<Response> {
        return request(this.getServer())
            .put(`/seller-requests/${id}/review`)
            .set('Authorization', `Bearer ${token}`)
            .send(data);
    }

    // ============ SALES ENDPOINTS ============

    /**
     * Cria uma compra
     */
    async createPurchase(
        token: string,
        data: { products: Array<{ productId: number; quantity: number }> }
    ): Promise<Response> {
        return request(this.getServer())
            .post('/sales/purchase')
            .set('Authorization', `Bearer ${token}`)
            .send(data);
    }

    /**
     * Lista minhas compras
     */
    async getMyPurchases(token: string): Promise<Response> {
        return request(this.getServer())
            .get('/sales/my-purchases')
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Lista minhas vendas
     */
    async getMySales(token: string): Promise<Response> {
        return request(this.getServer())
            .get('/sales/my-sales')
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Aprova uma venda
     */
    async approveSale(token: string, id: string): Promise<Response> {
        return request(this.getServer())
            .put(`/sales/${id}/approve`)
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Rejeita uma venda
     */
    async rejectSale(token: string, id: string): Promise<Response> {
        return request(this.getServer())
            .put(`/sales/${id}/reject`)
            .set('Authorization', `Bearer ${token}`);
    }

    /**
     * Obtém venda por ID
     */
    async getSaleById(token: string, id: string): Promise<Response> {
        return request(this.getServer())
            .get(`/sales/${id}`)
            .set('Authorization', `Bearer ${token}`);
    }
}
