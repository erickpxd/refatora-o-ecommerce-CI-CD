/**
 * Testes do CartView
 * 
 * Testa o componente de carrinho de compras
 */
import { render, screen, fireEvent } from '@testing-library/react';
import CartView from '@/views/CartView';
import { CartItem } from '@/viewModels/cartViewModel';

const mockItems: CartItem[] = [
    { id: '1', name: 'Produto 1', price: 50, quantity: 2 },
    { id: '2', name: 'Produto 2', price: 100, quantity: 1 },
];

const mockTotals = {
    subtotal: 200,
    shipping: 25,
    total: 225,
};

const mockProps = {
    items: mockItems,
    totals: mockTotals,
    onUpdateQuantity: jest.fn(),
    onRemoveItem: jest.fn(),
    onClearCart: jest.fn(),
    onCheckout: jest.fn(),
};

describe('CartView', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Renderização com itens', () => {
        it('deve exibir título do carrinho', () => {
            render(<CartView {...mockProps} />);
            expect(screen.getByText('Seu carrinho')).toBeInTheDocument();
        });

        it('deve exibir lista de itens', () => {
            render(<CartView {...mockProps} />);
            expect(screen.getByText('Produto 1')).toBeInTheDocument();
            expect(screen.getByText('Produto 2')).toBeInTheDocument();
        });

        it('deve exibir preços formatados', () => {
            render(<CartView {...mockProps} />);
            // Preços aparecem múltiplas vezes (unitário e total)
            expect(screen.getAllByText(/R\$ 50,00/).length).toBeGreaterThan(0);
            expect(screen.getAllByText(/R\$ 100,00/).length).toBeGreaterThan(0);
        });

        it('deve exibir resumo do pedido', () => {
            render(<CartView {...mockProps} />);
            expect(screen.getByText('Resumo do pedido')).toBeInTheDocument();
            expect(screen.getByText('Subtotal')).toBeInTheDocument();
            expect(screen.getByText('R$ 200,00')).toBeInTheDocument();
        });

        it('deve exibir frete', () => {
            render(<CartView {...mockProps} />);
            expect(screen.getByText('Frete estimado')).toBeInTheDocument();
            expect(screen.getByText('R$ 25,00')).toBeInTheDocument();
        });

        it('deve exibir total', () => {
            render(<CartView {...mockProps} />);
            expect(screen.getByText('R$ 225,00')).toBeInTheDocument();
        });

        it('deve exibir botão de esvaziar carrinho', () => {
            render(<CartView {...mockProps} />);
            expect(screen.getByText('Esvaziar carrinho')).toBeInTheDocument();
        });
    });

    describe('Carrinho vazio', () => {
        it('deve exibir mensagem de carrinho vazio', () => {
            render(<CartView {...mockProps} items={[]} totals={{ subtotal: 0, shipping: 0, total: 0 }} />);
            expect(screen.getByText('Seu carrinho está vazio')).toBeInTheDocument();
        });

        it('não deve exibir botão de esvaziar quando vazio', () => {
            render(<CartView {...mockProps} items={[]} totals={{ subtotal: 0, shipping: 0, total: 0 }} />);
            expect(screen.queryByText('Esvaziar carrinho')).not.toBeInTheDocument();
        });

        it('deve exibir valor zero quando frete é 0', () => {
            render(<CartView {...mockProps} items={[]} totals={{ subtotal: 0, shipping: 0, total: 0 }} />);
            expect(screen.getAllByText('R$ 0,00')).toHaveLength(3);
        });

        it('deve desabilitar botão de finalizar compra', () => {
            render(<CartView {...mockProps} items={[]} totals={{ subtotal: 0, shipping: 0, total: 0 }} />);
            expect(screen.getByText('Finalizar compra')).toBeDisabled();
        });
    });

    describe('Interações', () => {
        it('deve chamar onClearCart ao clicar em esvaziar', () => {
            render(<CartView {...mockProps} />);
            fireEvent.click(screen.getByText('Esvaziar carrinho'));
            expect(mockProps.onClearCart).toHaveBeenCalledTimes(1);
        });

        it('deve chamar onRemoveItem ao clicar em remover', () => {
            render(<CartView {...mockProps} />);
            const removeButtons = screen.getAllByText('Remover');
            fireEvent.click(removeButtons[0]);
            expect(mockProps.onRemoveItem).toHaveBeenCalledWith('1');
        });

        it('deve chamar onUpdateQuantity ao clicar em +', () => {
            render(<CartView {...mockProps} />);
            const plusButtons = screen.getAllByText('+');
            fireEvent.click(plusButtons[0]);
            expect(mockProps.onUpdateQuantity).toHaveBeenCalledWith('1', 3); // 2 + 1
        });

        it('deve chamar onUpdateQuantity ao clicar em -', () => {
            render(<CartView {...mockProps} />);
            const minusButtons = screen.getAllByRole('button', { name: /diminuir quantidade/i });
            fireEvent.click(minusButtons[0]);
            expect(mockProps.onUpdateQuantity).toHaveBeenCalledWith('1', 1); // 2 - 1
        });

        it('deve chamar onCheckout ao clicar em finalizar', () => {
            render(<CartView {...mockProps} />);
            fireEvent.click(screen.getByText('Finalizar compra'));
            expect(mockProps.onCheckout).toHaveBeenCalledTimes(1);
        });
    });

    describe('Estados de checkout', () => {
        it('deve exibir loading durante checkout', () => {
            render(<CartView {...mockProps} checkoutLoading={true} />);
            expect(screen.getByText('Processando…')).toBeInTheDocument();
        });

        it('deve desabilitar botão durante loading', () => {
            render(<CartView {...mockProps} checkoutLoading={true} />);
            expect(screen.getByText('Processando…')).toBeDisabled();
        });

        it('deve exibir erro de checkout', () => {
            render(<CartView {...mockProps} checkoutError="Erro ao processar pagamento" />);
            expect(screen.getByText('Erro ao processar pagamento')).toBeInTheDocument();
        });

        it('deve exibir modal de sucesso', () => {
            const onCloseSuccess = jest.fn();
            render(<CartView {...mockProps} checkoutSuccess={true} onCloseSuccess={onCloseSuccess} />);
            expect(screen.getByText('Compra realizada')).toBeInTheDocument();
        });

        it('deve chamar onCloseSuccess ao fechar modal', () => {
            const onCloseSuccess = jest.fn();
            render(<CartView {...mockProps} checkoutSuccess={true} onCloseSuccess={onCloseSuccess} />);

            const closeButtons = screen.getAllByText('Fechar');
            fireEvent.click(closeButtons[0]);
            expect(onCloseSuccess).toHaveBeenCalled();
        });
    });
});
