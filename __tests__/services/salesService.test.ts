/**
 * Testes do SalesService
 * 
 * Testa o fluxo de compra
 */

import { salesService, PurchaseItem } from '@/services/salesService';

describe('SalesService', () => {
    beforeEach(() => {
        (global.fetch as jest.Mock).mockClear();
    });

    describe('purchase', () => {
        const items: PurchaseItem[] = [
            { productId: 1, quantity: 2 },
            { productId: 2, quantity: 1 },
        ];

        it('deve processar compra com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify({ success: true, orderId: '12345' }),
            });

            const result = await salesService.purchase(items, 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/sales/purchase'),
                expect.objectContaining({
                    method: 'POST',
                    headers: expect.objectContaining({
                        Authorization: 'Bearer token123',
                    }),
                    body: expect.stringContaining('"productId":1'),
                })
            );
            expect(result.orderId).toBe('12345');
        });

        it('deve converter productId para número', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                text: async () => JSON.stringify({ success: true }),
            });

            await salesService.purchase([{ productId: '1', quantity: 1 }], 'token123');

            // Verificar que o body contém o ID como número
            const callArgs = (fetch as jest.Mock).mock.calls[0];
            const body = JSON.parse(callArgs[1].body);
            expect(body.products[0].productId).toBe(1);
        });

        it('deve lançar erro quando compra falha', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                text: async () => JSON.stringify({ message: 'Estoque insuficiente' }),
            });

            await expect(salesService.purchase(items, 'token123')).rejects.toThrow('Estoque insuficiente');
        });

        it('deve usar mensagem padrão quando API não retorna mensagem', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                text: async () => '',
            });

            await expect(salesService.purchase(items, 'token123')).rejects.toThrow('Erro ao processar compra');
        });
    });
});
