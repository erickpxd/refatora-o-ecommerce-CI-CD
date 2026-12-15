import { protectedFetch } from '@/services/api';
import { safeReturn, SESSION_EXPIRED } from '@/services/session';

describe('Sessão do marketplace', () => {
  it.each(['//other.example', '/.//other.example', '/path/..//other.example', '/\\other.example', '/%2fother.example', '/login?returnTo=/cart', '/api/users/me'])(
    'recusa retorno inseguro ou circular: %s', value => { expect(safeReturn(value)).toBe('/'); },
  );

  it('preserva caminho interno, parâmetros e âncora', () => {
    expect(safeReturn('/orders?status=pendente#meus-pedidos')).toBe('/orders?status=pendente#meus-pedidos');
  });

  it('distingue uma resposta 403 de uma sessão revogada', async () => {
    const expired = jest.fn();
    window.addEventListener(SESSION_EXPIRED, expired);
    const request = { headers: { Authorization: 'Bearer test-token' } };
    try {
      (fetch as jest.Mock).mockResolvedValueOnce({ status: 403 });
      await expect(protectedFetch('/api/seller', request)).rejects.toThrow('permissão');
      expect(expired).not.toHaveBeenCalled();
      (fetch as jest.Mock).mockResolvedValueOnce({ status: 401 });
      await expect(protectedFetch('/api/seller', request)).rejects.toThrow('sessão expirou');
      expect(expired).toHaveBeenCalledWith(expect.objectContaining({ detail: 'test-token' }));
    } finally {
      window.removeEventListener(SESSION_EXPIRED, expired);
    }
  });
});
