/**
 * Testes do ProductView
 * 
 * Este arquivo testa o componente de exibição de produto,
 * verificando renderização e interações do usuário.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import ProductView from '@/views/ProductView';
import type { UnifiedProduct } from '@/viewModels/productViewModel';

// Mock do produto para testes
const mockProduct: UnifiedProduct = {
    id: '1',
    name: 'Produto Teste',
    description: 'Descrição do produto para teste',
    price: 99.99,
    category: 'ELECTRONICS',
    image: 'https://example.com/image.jpg',
    amount: 10,
};

// Mock do Next.js Link
jest.mock('next/link', () => {
    return ({ children, href }: { children: React.ReactNode; href: string }) => (
        <a href={href}>{children}</a>
    );
});

describe('ProductView', () => {
    const mockOnAddToCart = jest.fn();

    beforeEach(() => {
        mockOnAddToCart.mockClear();
    });

    describe('Renderização', () => {
        it('deve renderizar as informações do produto corretamente', () => {
            render(<ProductView product={mockProduct} onAddToCart={mockOnAddToCart} />);

            // Verifica se as informações aparecem na tela
            expect(screen.getByText('Produto Teste')).toBeInTheDocument();
            expect(screen.getByText('Descrição do produto para teste')).toBeInTheDocument();
            expect(screen.getByText('ELECTRONICS')).toBeInTheDocument();
            expect(screen.getByText('R$ 99,99')).toBeInTheDocument();
        });

        it('deve exibir a imagem do produto', () => {
            render(<ProductView product={mockProduct} onAddToCart={mockOnAddToCart} />);

            const image = screen.getByRole('img');
            expect(image).toHaveAttribute('src', 'https://example.com/image.jpg');
            expect(image).toHaveAttribute('alt', 'Produto Teste');
        });

        it('deve ter link para página de detalhes do produto', () => {
            render(<ProductView product={mockProduct} onAddToCart={mockOnAddToCart} />);

            const link = screen.getByRole('link', { name: /ver item/i });
            expect(link).toHaveAttribute('href', '/products/1');
        });
    });

    describe('Interações', () => {
        it('deve chamar onAddToCart quando botão é clicado', () => {
            render(<ProductView product={mockProduct} onAddToCart={mockOnAddToCart} />);

            const addButton = screen.getByRole('button', { name: /adicionar ao carrinho/i });
            fireEvent.click(addButton);

            expect(mockOnAddToCart).toHaveBeenCalledTimes(1);
            expect(mockOnAddToCart).toHaveBeenCalledWith(mockProduct);
        });

        it('deve desabilitar botão quando produto está sem estoque', () => {
            const productNoStock = { ...mockProduct, amount: 0 };

            render(<ProductView product={productNoStock} onAddToCart={mockOnAddToCart} />);

            const button = screen.getByRole('button', { name: /sem estoque/i });
            expect(button).toBeDisabled();
        });

        it('não deve chamar onAddToCart quando produto está sem estoque', () => {
            const productNoStock = { ...mockProduct, amount: 0 };

            render(<ProductView product={productNoStock} onAddToCart={mockOnAddToCart} />);

            const button = screen.getByRole('button', { name: /sem estoque/i });
            fireEvent.click(button);

            expect(mockOnAddToCart).not.toHaveBeenCalled();
        });
    });

    describe('Formatação de Preço', () => {
        it('deve formatar preço em reais brasileiro', () => {
            const productExpensive = { ...mockProduct, price: 1234.56 };

            render(<ProductView product={productExpensive} onAddToCart={mockOnAddToCart} />);

            expect(screen.getByText('R$ 1.234,56')).toBeInTheDocument();
        });
    });
});
