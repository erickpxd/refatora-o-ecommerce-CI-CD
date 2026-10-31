/**
 * Testes do AuthViewModel
 * 
 * Testa o hook de autenticação
 */
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuthViewModel } from '@/viewModels/authViewModel';
import { authService } from '@/services/authService';

// Mock do authService
jest.mock('@/services/authService', () => ({
    authService: {
        signIn: jest.fn(),
        signUp: jest.fn(),
    },
}));

const mockAuthResponse = {
    id: '123',
    email: 'teste@email.com',
    username: 'usuario_teste',
    role: 'USER',
    access_token: 'token_fake',
};

describe('useAuthViewModel', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Estado inicial', () => {
        it('deve iniciar com loading false', () => {
            const { result } = renderHook(() => useAuthViewModel());

            expect(result.current.loading).toBe(false);
            expect(result.current.error).toBeNull();
            expect(result.current.successMessage).toBeNull();
        });
    });

    describe('signIn', () => {
        it('deve fazer login com sucesso', async () => {
            (authService.signIn as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

            const { result } = renderHook(() => useAuthViewModel());

            let response: any;
            await act(async () => {
                response = await result.current.signIn({ email: 'teste@email.com', password: 'senha123' });
            });

            expect(authService.signIn).toHaveBeenCalledWith({
                email: 'teste@email.com',
                password: 'senha123',
            });
            expect(response).toEqual(mockAuthResponse);
            expect(result.current.error).toBeNull();
        });

        it('deve definir erro quando login falha', async () => {
            (authService.signIn as jest.Mock).mockRejectedValueOnce(new Error('Credenciais inválidas'));

            const { result } = renderHook(() => useAuthViewModel());

            await act(async () => {
                await result.current.signIn({ email: 'teste@email.com', password: 'errada' });
            });

            expect(result.current.error).toBe('Credenciais inválidas');
        });

        it('deve gerenciar estado de loading durante login', async () => {
            (authService.signIn as jest.Mock).mockImplementation(
                () => new Promise((resolve) => setTimeout(() => resolve(mockAuthResponse), 100))
            );

            const { result } = renderHook(() => useAuthViewModel());

            // Iniciar login sem await
            act(() => {
                result.current.signIn({ email: 'teste@email.com', password: 'senha123' });
            });

            // Loading deve ser true durante a requisição
            expect(result.current.loading).toBe(true);

            // Aguardar conclusão
            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });
        });
    });

    describe('signUp', () => {
        it('deve registrar com sucesso e mostrar mensagem', async () => {
            (authService.signUp as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

            const { result } = renderHook(() => useAuthViewModel());

            await act(async () => {
                await result.current.signUp({ username: 'novo', email: 'novo@email.com', password: 'senha123' });
            });

            expect(result.current.successMessage).toBe('Conta criada com sucesso! Faça login com suas credenciais.');
            expect(result.current.error).toBeNull();
        });

        it('deve definir erro quando registro falha', async () => {
            (authService.signUp as jest.Mock).mockRejectedValueOnce(new Error('Email já cadastrado'));

            const { result } = renderHook(() => useAuthViewModel());

            await act(async () => {
                await result.current.signUp({ username: 'novo', email: 'existe@email.com', password: 'senha123' });
            });

            expect(result.current.error).toBe('Email já cadastrado');
        });
    });

    describe('clearMessages', () => {
        it('deve limpar erro e mensagem de sucesso', async () => {
            (authService.signUp as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

            const { result } = renderHook(() => useAuthViewModel());

            // Criar mensagem de sucesso
            await act(async () => {
                await result.current.signUp({ username: 'novo', email: 'novo@email.com', password: 'senha123' });
            });

            expect(result.current.successMessage).not.toBeNull();

            // Limpar mensagens
            act(() => {
                result.current.clearMessages();
            });

            expect(result.current.error).toBeNull();
            expect(result.current.successMessage).toBeNull();
        });
    });
});
