import { fireEvent, render, screen } from '@testing-library/react';
import HeaderView from '@/views/HeaderView';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

jest.mock('@/context/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('next/navigation', () => ({ useRouter: jest.fn(), usePathname: () => '/products' }));

describe('HeaderView', () => {
  const logout = jest.fn();
  const push = jest.fn();
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({ user: null, logout });
    (useRouter as jest.Mock).mockReturnValue({ push });
  });

  it('apresenta a marca e a navegação pública com um único acesso ao carrinho', () => {
    render(<HeaderView cartCount={5} />);
    expect(screen.getByAltText('Qatu')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Categorias' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Abrir carrinho, 5 itens' })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/login?returnTo=%2Fproducts');
  });

  it('envia uma pesquisa pelo formulário', () => {
    render(<HeaderView />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'café especial' } });
    fireEvent.submit(screen.getByRole('search'));
    expect(push).toHaveBeenCalledWith('/products?q=caf%C3%A9%20especial');
  });

  it('abre e fecha o menu pelo teclado', () => {
    render(<HeaderView />);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(screen.getByRole('navigation'), { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('exibe opções de administração, anúncios e encerramento da sessão', () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { role: 'admin' }, logout });
    render(<HeaderView />);
    expect(screen.getByRole('link', { name: 'Minha conta' })).toHaveAttribute('href', '/profile');
    expect(screen.getByRole('link', { name: 'Meus anúncios' })).toHaveAttribute('href', '/seller/products');
    expect(screen.getByRole('link', { name: 'Solicitações' })).toHaveAttribute('href', '/admin/seller-requests');
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(logout).toHaveBeenCalledTimes(1);
  });
});
