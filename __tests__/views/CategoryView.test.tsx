/**
 * Testes do CategoryView
 * 
 * Testa o componente de categoria
 */
import { render, screen, fireEvent } from '@testing-library/react';
import CategoryView from '@/views/CategoryView';

// Mock do Next.js Image
jest.mock('next/image', () => ({
    __esModule: true,
    default: (props: any) => <img {...props} />,
}));

const mockCategory = {
    id: 1,
    name: 'Eletrônicos',
    value: 'ELECTRONICS',
    icon: 'fas fa-laptop',
    image: 'https://example.com/electronics.jpg',
};

describe('CategoryView', () => {
    const mockOnClick = jest.fn();

    beforeEach(() => {
        mockOnClick.mockClear();
    });

    describe('Renderização', () => {
        it('deve exibir nome da categoria', () => {
            render(<CategoryView category={mockCategory} onClick={mockOnClick} />);
            expect(screen.getByText('Eletrônicos')).toBeInTheDocument();
        });

        it('deve exibir imagem da categoria', () => {
            render(<CategoryView category={mockCategory} onClick={mockOnClick} />);
            const image = screen.getByRole('img');
            expect(image).toHaveAttribute('src', 'https://example.com/electronics.jpg');
            expect(image).toHaveAttribute('alt', 'Eletrônicos');
        });
    });

    describe('Interações', () => {
        it('deve chamar onClick com id da categoria ao clicar', () => {
            render(<CategoryView category={mockCategory} onClick={mockOnClick} />);

            const card = screen.getByText('Eletrônicos').closest('.category-card');
            fireEvent.click(card!);

            expect(mockOnClick).toHaveBeenCalledWith(1);
        });
    });
});
