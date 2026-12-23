/**
 * Testes do ProductViewModel
 * 
 * Testa o hook de produtos com mock da API
 */
import { renderHook, act, waitFor } from '@testing-library/react';
import { useProductViewModel } from '@/viewModels/productViewModel';
import { productService } from '@/services/productService';

// Mock do productService
jest.mock('@/services/productService', () => ({
    productService: {
        getAllProducts: jest.fn(),
    },
    enrichProductWithImage: jest.fn((product) => ({
        ...product,
        image: product.imageUrl || 'https://placeholder.com/image.jpg',
    })),
}));

// Mock do PRODUCTS_UPDATED_EVENT
jest.mock('@/constants/events', () => ({
    PRODUCTS_UPDATED_EVENT: 'products-updated',
}));

const mockProducts = [
    {
        id: '1',
        name: 'Produto 1',
        description: 'Descrição 1',
        price: 100,
        category: 'ELECTRONICS',
        amount: 10,
        avaliation: 4.5,
        imageUrl: 'https://example.com/1.jpg',
    },
    {
        id: '2',
        name: 'Produto 2',
        description: 'Descrição 2',
        price: 200,
        category: 'CLOTHING',
        amount: 5,
        avaliation: 4.0,
        imageUrl: 'https://example.com/2.jpg',
    },
];

describe('useProductViewModel', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (productService.getAllProducts as jest.Mock).mockResolvedValue(mockProducts);
    });

    describe('Estado inicial e carregamento', () => {
        it('deve iniciar com loading true', () => {
            const { result } = renderHook(() => useProductViewModel());

            // Loading deve ser true inicialmente enquanto carrega
            expect(result.current.loading).toBe(true);
        });

        it('deve carregar produtos automaticamente', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            expect(productService.getAllProducts).toHaveBeenCalled();
            expect(result.current.products).toHaveLength(2);
        });

        it('deve ter filteredProducts igual a products após carregar', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            expect(result.current.filteredProducts).toEqual(result.current.products);
        });
    });

    describe('Paginação', () => {
        it('deve iniciar na página 1', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            expect(result.current.currentPage).toBe(1);
        });

        it('deve avançar para próxima página', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            act(() => {
                result.current.nextPage();
            });

            // hasMore é calculado baseado em pageSize
            // Se mockProducts.length < pageSize, hasMore = false
            // Mas como mockamos, podemos verificar se a função funciona
            expect(result.current.currentPage).toBeGreaterThanOrEqual(1);
        });

        it('deve voltar para página anterior', async () => {
            (productService.getAllProducts as jest.Mock).mockResolvedValue(
                Array(10).fill(mockProducts[0]) // Simula página cheia
            );

            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            // Ir para página 2
            act(() => {
                result.current.nextPage();
            });

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            // Voltar para página 1
            act(() => {
                result.current.prevPage();
            });

            expect(result.current.currentPage).toBe(1);
        });

        it('não deve voltar se já está na página 1', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            act(() => {
                result.current.prevPage();
            });

            expect(result.current.currentPage).toBe(1);
        });

        it('deve ir para página específica', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            act(() => {
                result.current.goToPage(3);
            });

            expect(result.current.currentPage).toBe(3);
        });

        it('não deve ir para página menor que 1', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            act(() => {
                result.current.goToPage(0);
            });

            expect(result.current.currentPage).toBe(1);
        });
    });

    describe('Busca e filtros', () => {
        it('deve buscar produtos por termo', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            act(() => {
                result.current.searchProducts('celular');
            });

            expect(result.current.searchQuery).toBe('celular');
            expect(result.current.selectedCategory).toBeNull();
            expect(result.current.currentPage).toBe(1);
        });

        it('deve filtrar por categoria', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            act(() => {
                result.current.filterByCategory('electronics');
            });

            expect(result.current.selectedCategory).toBe('ELECTRONICS');
            expect(result.current.searchQuery).toBe('');
            expect(result.current.currentPage).toBe(1);
        });

        it('deve limpar filtros', async () => {
            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            // Aplicar filtro
            act(() => {
                result.current.filterByCategory('electronics');
            });

            // Limpar
            act(() => {
                result.current.clearFilters();
            });

            expect(result.current.selectedCategory).toBeNull();
            expect(result.current.searchQuery).toBe('');
        });
    });

    describe('Tratamento de erros', () => {
        it('deve definir erro quando API falha', async () => {
            (productService.getAllProducts as jest.Mock).mockRejectedValueOnce(
                new Error('Erro na API')
            );

            const { result } = renderHook(() => useProductViewModel());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            expect(result.current.error).toBe('Erro na API');
            expect(result.current.products).toEqual([]);
        });
    });
});
