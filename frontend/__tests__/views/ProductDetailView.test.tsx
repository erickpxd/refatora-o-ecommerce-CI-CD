/**
 * Testes do ProductDetailView
 * 
 * Testa o componente de detalhes do produto
 */
import { render, screen, fireEvent } from '@testing-library/react';
import ProductDetailView from '@/views/ProductDetailView';
import { ProductDetail } from '@/services/productService';

const mockProduct: ProductDetail = {
    id: '1',
    name: 'Produto Detalhe',
    description: 'Descrição completa',
    price: 199.99,
    category: 'ELECTRONICS',
    image: 'https://example.com/detail.jpg',
    amount: 5,
    avaliation: 4.5,
    comments: [
        { id: '1', content: 'Comentário legal', createdAt: '2024-01-01', author: 'User1' }
    ],
};

const mockProps = {
    product: mockProduct,
    loading: false,
    error: null,
    averageRating: { average: 4.5, total: 10 },
    comment: '',
    rating: 0,
    commentSubmission: { loading: false, error: null, success: null },
    ratingSubmission: { loading: false, error: null, success: null },
    onCommentChange: jest.fn(),
    onRatingChange: jest.fn(),
    onSubmitComment: jest.fn(),
    onSubmitRating: jest.fn(),
    onAddToCart: jest.fn(),
};

describe('ProductDetailView', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Estados de carregamento e erro', () => {
        it('deve exibir skeleton loading quando loading é true', () => {
            render(<ProductDetailView {...mockProps} loading={true} />);
            // Verifica classes de animação skeleton
            const skeleton = screen.getByRole('status', { name: 'Carregando produto' });
            expect(skeleton).toBeInTheDocument();
        });

        it('deve exibir erro quando error não é null', () => {
            const errorMessage = 'Produto não encontrado';
            render(<ProductDetailView {...mockProps} error={errorMessage} />);
            expect(screen.getByText(errorMessage)).toBeInTheDocument();
        });
    });

    describe('Renderização do produto', () => {
        it('deve exibir informações principais', () => {
            render(<ProductDetailView {...mockProps} />);
            // Nome aparece no breadcrumb e no título principal
            expect(screen.getByRole('heading', { name: 'Produto Detalhe' })).toBeInTheDocument();
            expect(screen.getByText('Descrição completa')).toBeInTheDocument();
            expect(screen.getByText('R$ 199,99')).toBeInTheDocument();
            expect(screen.getByRole('link', { name: 'Eletrônicos' })).toBeInTheDocument();
        });

        it('deve exibir estoque e avaliações', () => {
            render(<ProductDetailView {...mockProps} />);
            expect(screen.getByText('5 em estoque')).toBeInTheDocument();
            // "10 avaliações" está dentro de um span, verificamos o texto aproximado ou partes dele
            expect(screen.getByText(/10 avaliações/)).toBeInTheDocument();
        });

        it('deve renderizar comentários existentes', () => {
            render(<ProductDetailView {...mockProps} />);
            expect(screen.getByText('Comentário legal')).toBeInTheDocument();
            expect(screen.getByText('User1')).toBeInTheDocument();
        });
    });

    describe('Interações', () => {
        it('deve chamar onAddToCart ao clicar no botão', () => {
            render(<ProductDetailView {...mockProps} />);
            fireEvent.click(screen.getByText('Adicionar ao carrinho'));
            expect(mockProps.onAddToCart).toHaveBeenCalled();
        });

        it('botão deve estar desabilitado se sem estoque', () => {
            const noStockProps = {
                ...mockProps,
                product: { ...mockProduct, amount: 0 },
            };
            render(<ProductDetailView {...noStockProps} />);

            const button = screen.getByRole('button', { name: 'Adicionar ao carrinho' });
            expect(button).toBeDisabled();
        });
    });

    describe('Formulários de Avaliação e Comentário', () => {
        it('deve permitir alterar nota de avaliação', () => {
            render(<ProductDetailView {...mockProps} />);
            const input = screen.getByLabelText('Avalie o produto');
            fireEvent.change(input, { target: { value: '5' } });

            expect(mockProps.onRatingChange).toHaveBeenCalledWith(5);
        });

        it('deve permitir escrever comentário', () => {
            render(<ProductDetailView {...mockProps} />);
            const textarea = screen.getByLabelText('Escreva um comentário');
            fireEvent.change(textarea, { target: { value: 'Meu review' } });

            expect(mockProps.onCommentChange).toHaveBeenCalledWith('Meu review');
        });

        it('deve exibir feedback de envio (loading/sucesso/erro)', () => {
            const loadingProps = {
                ...mockProps,
                ratingSubmission: { loading: true, error: null, success: null },
            };
            render(<ProductDetailView {...loadingProps} />);
            expect(screen.getByRole('button', { name: 'Enviar avaliação' })).toBeDisabled();
        });

        it('deve exibir mensagem de sucesso no comentário', () => {
            const successProps = {
                ...mockProps,
                commentSubmission: { loading: false, error: null, success: 'Comentário enviado!' },
            };
            render(<ProductDetailView {...successProps} />);
            expect(screen.getByText('Comentário enviado!')).toBeInTheDocument();
        });
    });
});
