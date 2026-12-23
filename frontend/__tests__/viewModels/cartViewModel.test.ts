/**
 * Testes do CartViewModel
 * 
 * Testa as funções de carrinho de compras
 */
import { renderHook, act } from '@testing-library/react';
import { useCartViewModel, CartProductInput } from '@/viewModels/cartViewModel';

// Mock do localStorage
const localStorageMock = (() => {
    let store: { [key: string]: string } = {};
    return {
        getItem: jest.fn((key: string) => store[key] || null),
        setItem: jest.fn((key: string, value: string) => {
            store[key] = value;
        }),
        removeItem: jest.fn((key: string) => {
            delete store[key];
        }),
        clear: jest.fn(() => {
            store = {};
        }),
    };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

const mockProduct: CartProductInput = {
    id: '1',
    name: 'Produto Teste',
    price: 99.99,
    image: 'https://example.com/image.jpg',
    amount: 10,
};

describe('useCartViewModel', () => {
    beforeEach(() => {
        localStorageMock.clear();
        jest.clearAllMocks();
    });

    describe('Estado inicial', () => {
        it('deve iniciar com carrinho vazio', () => {
            const { result } = renderHook(() => useCartViewModel());

            expect(result.current.items).toEqual([]);
            expect(result.current.itemCount).toBe(0);
            expect(result.current.totals.total).toBe(0);
        });

        it('deve carregar itens do localStorage', () => {
            const savedItems = [{ id: '1', name: 'Produto', price: 50, quantity: 2 }];
            localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(savedItems));

            const { result } = renderHook(() => useCartViewModel());

            // O hook usa useEffect para carregar, então verificamos após renderização inicial
            expect(localStorageMock.getItem).toHaveBeenCalledWith('qatu-cart');
        });
    });

    describe('addItem', () => {
        it('deve adicionar item ao carrinho', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1);
            });

            expect(result.current.items).toHaveLength(1);
            expect(result.current.items[0].name).toBe('Produto Teste');
            expect(result.current.items[0].quantity).toBe(1);
        });

        it('deve incrementar quantidade se item já existe', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1);
            });

            act(() => {
                result.current.addItem(mockProduct, 2);
            });

            expect(result.current.items).toHaveLength(1);
            expect(result.current.items[0].quantity).toBe(3);
        });

        it('deve respeitar limite de estoque', () => {
            const productLimitedStock = { ...mockProduct, amount: 5 };
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(productLimitedStock, 10);
            });

            // Será limitado ao estoque na segunda adição
            act(() => {
                result.current.addItem(productLimitedStock, 10);
            });

            expect(result.current.items[0].quantity).toBeLessThanOrEqual(5);
        });

        it('deve converter preço string para número', () => {
            const productStringPrice = { ...mockProduct, price: '149.99' };
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(productStringPrice, 1);
            });

            expect(result.current.items[0].price).toBe(149.99);
        });

        it('deve persistir no localStorage', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1);
            });

            expect(localStorageMock.setItem).toHaveBeenCalledWith(
                'qatu-cart',
                expect.stringContaining('Produto Teste')
            );
        });
    });

    describe('removeItem', () => {
        it('deve remover item do carrinho', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1);
            });

            expect(result.current.items).toHaveLength(1);

            act(() => {
                result.current.removeItem('1');
            });

            expect(result.current.items).toHaveLength(0);
        });
    });

    describe('updateQuantity', () => {
        it('deve atualizar quantidade do item', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1);
            });

            act(() => {
                result.current.updateQuantity('1', 5);
            });

            expect(result.current.items[0].quantity).toBe(5);
        });

        it('deve remover item quando quantidade é 0 ou menor', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1);
            });

            act(() => {
                result.current.updateQuantity('1', 0);
            });

            expect(result.current.items).toHaveLength(0);
        });

        it('deve respeitar limite de estoque ao atualizar', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1); // amount = 10
            });

            act(() => {
                result.current.updateQuantity('1', 100);
            });

            expect(result.current.items[0].quantity).toBe(10);
        });
    });

    describe('clearCart', () => {
        it('deve limpar todo o carrinho', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 2);
                result.current.addItem({ ...mockProduct, id: '2', name: 'Outro' }, 1);
            });

            expect(result.current.items).toHaveLength(2);

            act(() => {
                result.current.clearCart();
            });

            expect(result.current.items).toHaveLength(0);
        });
    });

    describe('totals', () => {
        it('deve calcular subtotal corretamente', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 2); // 99.99 * 2 = 199.98
            });

            expect(result.current.totals.subtotal).toBeCloseTo(199.98);
        });

        it('deve calcular frete de R$ 25 quando há itens', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1);
            });

            expect(result.current.totals.shipping).toBe(25);
        });

        it('deve ter frete 0 quando carrinho vazio', () => {
            const { result } = renderHook(() => useCartViewModel());

            expect(result.current.totals.shipping).toBe(0);
        });

        it('deve calcular total = subtotal + frete', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 1); // 99.99 + 25 = 124.99
            });

            expect(result.current.totals.total).toBeCloseTo(124.99);
        });
    });

    describe('itemCount', () => {
        it('deve contar total de itens', () => {
            const { result } = renderHook(() => useCartViewModel());

            act(() => {
                result.current.addItem(mockProduct, 3);
                result.current.addItem({ ...mockProduct, id: '2' }, 2);
            });

            expect(result.current.itemCount).toBe(5);
        });
    });
});
