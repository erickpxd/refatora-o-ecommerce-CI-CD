/**
 * Testes do SellerRequestService
 * 
 * Testa o fluxo de solicitação de vendedor
 */

import { sellerRequestService, SellerRequest } from '@/services/sellerRequestService';

const mockSellerRequest: SellerRequest = {
    id: '1',
    user_id: 'user123',
    status: 'PENDING',
    reason: 'Quero vender produtos',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    user: { username: 'usuario', email: 'usuario@email.com' },
};

describe('SellerRequestService', () => {
    beforeEach(() => {
        (global.fetch as jest.Mock).mockClear();
    });

    describe('create', () => {
        it('deve criar solicitação com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify(mockSellerRequest),
            });

            const result = await sellerRequestService.create('Quero vender produtos', 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/seller-requests'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ reason: 'Quero vender produtos' }),
                })
            );
            expect(result.status).toBe('PENDING');
        });

        it('deve lançar erro quando já existe solicitação pendente', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                text: async () => JSON.stringify({ message: 'Já existe uma solicitação pendente' }),
            });

            await expect(sellerRequestService.create('Razão', 'token123')).rejects.toThrow('Já existe uma solicitação pendente');
        });

        it('deve lançar erro quando resposta é vazia', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => '',
            });

            await expect(sellerRequestService.create('Razão', 'token123')).rejects.toThrow('Resposta vazia da API');
        });
    });

    describe('getMine', () => {
        it('deve buscar solicitação do usuário', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify(mockSellerRequest),
            });

            const result = await sellerRequestService.getMine('token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/seller-requests/my-request'),
                expect.any(Object)
            );
            expect(result?.id).toBe('1');
        });

        it('deve retornar null quando não existe solicitação (404)', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 404,
            });

            const result = await sellerRequestService.getMine('token123');

            expect(result).toBeNull();
        });
    });

    describe('cancelMine', () => {
        it('deve cancelar solicitação com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => '',
            });

            await expect(sellerRequestService.cancelMine('token123')).resolves.not.toThrow();

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/seller-requests/my-request'),
                expect.objectContaining({ method: 'DELETE' })
            );
        });
    });

    describe('listAll', () => {
        it('deve listar todas as solicitações', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify([mockSellerRequest]),
            });

            const result = await sellerRequestService.listAll('token123');

            expect(result).toHaveLength(1);
        });

        it('deve filtrar por status', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify([]),
            });

            await sellerRequestService.listAll('token123', 'APPROVED');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('?status=APPROVED'),
                expect.any(Object)
            );
        });
    });

    describe('review', () => {
        it('deve aprovar solicitação', async () => {
            const approvedRequest = { ...mockSellerRequest, status: 'APPROVED' as const };
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify(approvedRequest),
            });

            const result = await sellerRequestService.review('1', 'APPROVED', 'Aprovado!', 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/seller-requests/1/review'),
                expect.objectContaining({
                    method: 'PUT',
                    body: expect.stringContaining('"status":"APPROVED"'),
                })
            );
            expect(result.status).toBe('APPROVED');
        });

        it('deve rejeitar solicitação', async () => {
            const rejectedRequest = { ...mockSellerRequest, status: 'REJECTED' as const };
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify(rejectedRequest),
            });

            const result = await sellerRequestService.review('1', 'REJECTED', 'Motivo inválido', 'token123');

            expect(result.status).toBe('REJECTED');
        });
    });
});
