/**
 * Testes do HeaderView
 * 
 * Testa o componente de cabeçalho
 */
import { render, screen, fireEvent } from '@testing-library/react';
import HeaderView from '@/views/HeaderView';
import { useAuth } from '@/context/AuthContext';

// Mock do context de auth
jest.mock('@/context/AuthContext', () => ({
    useAuth: jest.fn(),
}));

// Mock do Next.js Link e Image
jest.mock('next/link', () => ({
    __esModule: true,
    default: ({ children, href }: { children: React.ReactNode; href: string }) => (
        <a href={href}>{children}</a>
    ),
}));

jest.mock('next/image', () => ({
    __esModule: true,
    default: (props: any) => <img {...props} />,
}));

// Mock do AuthModalView
jest.mock('@/views/AuthModalView', () => () => <div data-testid="auth-modal">Modal de Auth</div>);

describe('HeaderView', () => {
    const mockOnSearch = jest.fn();
    const mockLogout = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        (useAuth as jest.Mock).mockReturnValue({
            isAuthenticated: false,
            user: null,
            logout: mockLogout,
        });
    });

    describe('Renderização básica', () => {
        it('deve renderizar logo e links de navegação', () => {
            render(<HeaderView onSearch={mockOnSearch} />);

            expect(screen.getByAltText('Qatu Logo')).toBeInTheDocument();
            expect(screen.getByText('Home')).toBeInTheDocument();
            expect(screen.getByText('Carrinho')).toBeInTheDocument();
            expect(screen.getByText('Anunciar')).toBeInTheDocument();
        });

        it('deve exibir contador do carrinho', () => {
            render(<HeaderView onSearch={mockOnSearch} cartCount={5} />);
            expect(screen.getByText('5')).toBeInTheDocument();
        });
    });

    describe('Busca', () => {
        it('deve permitir digitar na busca', () => {
            render(<HeaderView onSearch={mockOnSearch} />);

            const input = screen.getByPlaceholderText('Search for products...');
            fireEvent.change(input, { target: { value: 'iphone' } });

            expect(input).toHaveValue('iphone');
        });

        it('deve chamar onSearch ao pressionar Enter', () => {
            render(<HeaderView onSearch={mockOnSearch} />);

            const input = screen.getByPlaceholderText('Search for products...');
            fireEvent.change(input, { target: { value: 'iphone' } });
            fireEvent.keyPress(input, { key: 'Enter', code: 'Enter', charCode: 13 });

            expect(mockOnSearch).toHaveBeenCalledWith('iphone');
        });
    });

    describe('Usuário não logado', () => {
        it('deve exibir ícone de usuário não logado', () => {
            render(<HeaderView onSearch={mockOnSearch} />);
            // Ícone fas fa-user
            const userIcon = document.querySelector('.fa-user');
            expect(userIcon).toBeInTheDocument();
        });

        it('deve exibir link "Quero ser vendedor"', () => {
            render(<HeaderView onSearch={mockOnSearch} />);
            expect(screen.getAllByText('Quero ser vendedor')[0]).toBeInTheDocument();
        });

        it('deve abrir modal de auth ao clicar no ícone de usuário', () => {
            render(<HeaderView onSearch={mockOnSearch} />);

            // Encontrar container do ícone de usuário
            const userIconContainer = document.querySelector('.user-icon-container');
            fireEvent.click(userIconContainer!);

            expect(screen.getByTestId('auth-modal')).toBeInTheDocument();
        });
    });

    describe('Usuário logado (Cliente)', () => {
        const mockUser = { username: 'Cliente Teste', email: 'cliente@teste.com', role: 'user' };

        beforeEach(() => {
            (useAuth as jest.Mock).mockReturnValue({
                isAuthenticated: true,
                user: mockUser,
                logout: mockLogout,
            });
        });

        it('deve exibir informações do usuário', () => {
            render(<HeaderView onSearch={mockOnSearch} />);
            expect(screen.getByText('Cliente Teste')).toBeInTheDocument();
            expect(screen.getByText('cliente@teste.com')).toBeInTheDocument();
        });

        it('deve abrir menu de usuário ao clicar', () => {
            render(<HeaderView onSearch={mockOnSearch} />);

            const userIconContainer = document.querySelector('.user-icon-container');
            fireEvent.click(userIconContainer!);

            expect(screen.getByText('Sair')).toBeInTheDocument();
        });

        it('deve fazer logout ao clicar em sair', () => {
            render(<HeaderView onSearch={mockOnSearch} />);

            // Abrir menu
            const userIconContainer = document.querySelector('.user-icon-container');
            fireEvent.click(userIconContainer!);

            // Clicar em sair
            fireEvent.click(screen.getByText('Sair'));

            expect(mockLogout).toHaveBeenCalled();
        });
    });

    describe('Usuário logado (Vendedor)', () => {
        const mockSeller = { username: 'Vendedor', email: 'seller@teste.com', role: 'seller' };

        beforeEach(() => {
            (useAuth as jest.Mock).mockReturnValue({
                isAuthenticated: true,
                user: mockSeller,
                logout: mockLogout,
            });
        });

        it('não deve exibir link "Quero ser vendedor"', () => {
            render(<HeaderView onSearch={mockOnSearch} />);
            // queryAllByText retorna array vazio se não encontrar
            expect(screen.queryAllByText('Quero ser vendedor')).toHaveLength(0);
        });

        it('deve exibir link "Meus produtos"', () => {
            render(<HeaderView onSearch={mockOnSearch} />);
            expect(screen.getByText('Meus produtos')).toBeInTheDocument();
        });
    });

    describe('Usuário logado (Admin)', () => {
        const mockAdmin = { username: 'Admin', email: 'admin@teste.com', role: 'admin' };

        beforeEach(() => {
            (useAuth as jest.Mock).mockReturnValue({
                isAuthenticated: true,
                user: mockAdmin,
                logout: mockLogout,
            });
        });

        it('deve exibir link "Solicitações"', () => {
            render(<HeaderView onSearch={mockOnSearch} />);
            expect(screen.getByText('Solicitações')).toBeInTheDocument();
        });
    });
});
