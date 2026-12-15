/**
 * Testes do AuthService
 * 
 * Este arquivo testa o serviço de autenticação que faz
 * as chamadas para a API de login e registro.
 */
import { authService, LoginData, RegisterData } from '@/services/authService';

// Mock da resposta de sucesso do login
const mockAuthResponse = {
    id: '123',
    email: 'teste@email.com',
    username: 'usuario_teste',
    role: 'USER',
    access_token: 'token_fake_abc123',
};

describe('AuthService', () => {
    // Antes de cada teste, limpa os mocks
    beforeEach(() => {
        (global.fetch as jest.Mock).mockClear();
    });

    describe('signIn - Login', () => {
        it('deve fazer login com sucesso quando credenciais estão corretas', async () => {
            // Configura o mock do fetch para retornar sucesso
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => mockAuthResponse,
            });

            // Dados de login
            const loginData: LoginData = {
                email: 'teste@email.com',
                password: 'senha123',
            };

            // Executa o login
            const result = await authService.signIn(loginData);

            // Verifica se o fetch foi chamado corretamente
            expect(fetch).toHaveBeenCalledTimes(1);
            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/auth/signin'),
                expect.objectContaining({
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(loginData),
                })
            );

            // Verifica o resultado
            expect(result).toEqual(mockAuthResponse);
            expect(result.access_token).toBeDefined();
        });

        it('deve lançar erro quando credenciais estão incorretas', async () => {
            // Configura o mock para retornar erro
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 409,
                json: async () => ({ message: 'Credenciais inválidas' }),
            });

            const loginData: LoginData = {
                email: 'email@errado.com',
                password: 'senhaerrada',
            };

            // Verifica se lança o erro esperado
            await expect(authService.signIn(loginData)).rejects.toThrow('E-mail ou senha incorretos.');
        });

        it('deve lançar erro genérico quando API não retorna mensagem', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                json: async () => ({}),
            });

            const loginData: LoginData = {
                email: 'teste@email.com',
                password: 'senha123',
            };

            await expect(authService.signIn(loginData)).rejects.toThrow('Não foi possível entrar. Tente novamente.');
        });
    });

    describe('signUp - Registro', () => {
        it('deve registrar novo usuário com sucesso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => mockAuthResponse,
            });

            const registerData: RegisterData = {
                username: 'novo_usuario',
                email: 'novo@email.com',
                password: 'senha123',
            };

            const result = await authService.signUp(registerData);

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/auth/signup'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify(registerData),
                })
            );

            expect(result.username).toBe('usuario_teste');
        });

        it('deve lançar erro quando email já está em uso', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 409,
                json: async () => ({ message: 'Email já cadastrado' }),
            });

            const registerData: RegisterData = {
                username: 'usuario',
                email: 'existente@email.com',
                password: 'senha123',
            };

            await expect(authService.signUp(registerData)).rejects.toThrow('Não foi possível cadastrar com esse e-mail.');
        });
    });
});
