/**
 * Testes do ProductService
 * 
 * Testa todas as operações de produtos (CRUD, comentários, avaliações)
 */

import { productService, enrichProductWithImage, PLACEHOLDER_IMAGE } from '@/services/productService';

// Mocks de produtos
const mockProduct = {
    id: '1',
    name: 'Produto Teste',
    description: 'Descrição',
    price: 99.99,
    amount: 10,
    category: 'ELECTRONICS',
    avaliation: 4.5,
    imageUrl: 'https://example.com/image.jpg',
};

const mockProductDetail = {
    ...mockProduct,
    user: { username: 'vendedor', email: 'vendedor@email.com' },
    comments: [
        { id: '1', comment: 'Ótimo produto!', created_at: '2024-01-01', user: { username: 'cliente1' } }
    ],
};

describe('ProductService', () => {
    beforeEach(() => {
        (global.fetch as jest.Mock).mockClear();
    });

    describe('getAllProducts', () => {
        it('deve buscar produtos com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => [mockProduct],
            });

            const result = await productService.getAllProducts();

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/products/all'),
                expect.objectContaining({ method: 'GET' })
            );
            expect(result).toEqual([mockProduct]);
        });

        it('deve passar parâmetros de busca corretamente', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => [],
            });

            await productService.getAllProducts({
                page: 2,
                pageSize: 20,
                category: 'electronics',
                search: 'celular',
            });

            expect(fetch).toHaveBeenCalledWith(
                expect.stringMatching(/page=2.*pageSize=20.*category=ELECTRONICS.*search=celular/),
                expect.any(Object)
            );
        });

        it('deve lançar erro quando API falha', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'Erro no servidor' }),
            });

            await expect(productService.getAllProducts()).rejects.toThrow('Erro no servidor');
        });
    });

    describe('getProductById', () => {
        it('deve buscar produto por ID com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => mockProductDetail,
            });

            const result = await productService.getProductById('1');

            expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/products/1'));
            expect(result.name).toBe('Produto Teste');
            expect(result.comments).toHaveLength(1);
            expect(result.comments[0].author).toBe('cliente1');
        });

        it('deve lançar erro quando produto não existe', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'Produto não encontrado' }),
            });

            await expect(productService.getProductById('999')).rejects.toThrow('Produto não encontrado');
        });
    });

    describe('getMyProducts', () => {
        it('deve buscar produtos do vendedor logado', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => [mockProduct],
            });

            const result = await productService.getMyProducts('token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/products/my'),
                expect.objectContaining({
                    headers: expect.objectContaining({
                        Authorization: 'Bearer token123',
                    }),
                })
            );
            expect(result).toEqual([mockProduct]);
        });
    });

    describe('createProduct', () => {
        const newProduct = {
            name: 'Novo Produto',
            description: 'Descrição do novo produto',
            price: 149.99,
            amount: 5,
            category: 'BOOKS',
            imageUrl: 'https://example.com/novo.jpg',
        };

        it('deve criar produto com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: '2', ...newProduct }),
            });

            const result = await productService.createProduct(newProduct, 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/products/create'),
                expect.objectContaining({
                    method: 'POST',
                    body: expect.stringContaining('"name":"Novo Produto"'),
                })
            );
            expect(result.id).toBe('2');
        });

        it('deve adicionar avaliation padrão 0', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: '2', ...newProduct, avaliation: 0 }),
            });

            await productService.createProduct(newProduct, 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    body: expect.stringContaining('"avaliation":0'),
                })
            );
        });

        it('deve lançar erro quando criação falha', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'Categoria inválida' }),
            });

            await expect(productService.createProduct(newProduct, 'token123')).rejects.toThrow('Categoria inválida');
        });
    });

    describe('updateProduct', () => {
        it('deve atualizar produto com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({ ...mockProduct, name: 'Produto Atualizado' }),
            });

            const result = await productService.updateProduct('1', { name: 'Produto Atualizado' }, 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/products/1'),
                expect.objectContaining({ method: 'PUT' })
            );
            expect(result.name).toBe('Produto Atualizado');
        });
    });

    describe('deleteProduct', () => {
        it('deve deletar produto com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
            });

            await expect(productService.deleteProduct('1', 'token123')).resolves.not.toThrow();

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/products/1'),
                expect.objectContaining({ method: 'DELETE' })
            );
        });

        it('deve lançar erro quando não autorizado', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'Não autorizado' }),
            });

            await expect(productService.deleteProduct('1', 'token-invalido')).rejects.toThrow('Não autorizado');
        });
    });

    describe('addComment', () => {
        it('deve adicionar comentário com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: '10', content: 'Muito bom!' }),
            });

            const result = await productService.addComment('1', { content: 'Muito bom!' }, 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/products/1/comments'),
                expect.objectContaining({ method: 'POST' })
            );
            expect(result.content).toBe('Muito bom!');
        });
    });

    describe('addRating', () => {
        it('deve adicionar avaliação com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: '20', rating: 5 }),
            });

            const result = await productService.addRating('1', { rating: 5 }, 'token123');

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/products/1/ratings'),
                expect.objectContaining({ method: 'POST' })
            );
            expect(result.rating).toBe(5);
        });
    });

    describe('getAverageRating', () => {
        it('deve buscar média de avaliações', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({ average: 4.5, total: 10 }),
            });

            const result = await productService.getAverageRating('1');

            expect(result.average).toBe(4.5);
            expect(result.total).toBe(10);
        });
    });
});

describe('enrichProductWithImage', () => {
    it('deve usar imageUrl quando disponível', () => {
        const result = enrichProductWithImage(mockProduct);
        expect(result.image).toBe('https://example.com/image.jpg');
    });

    it('deve usar placeholder quando não há imagem', () => {
        const productWithoutImage = { ...mockProduct, imageUrl: undefined };
        const result = enrichProductWithImage(productWithoutImage);
        expect(result.image).toBe(PLACEHOLDER_IMAGE);
    });
});
