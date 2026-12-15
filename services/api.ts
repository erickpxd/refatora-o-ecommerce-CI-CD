import { SESSION_EXPIRED, tokenExpiry } from './session';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export function sessionExpired(token: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED, { detail: token }));
  }
}

export async function protectedFetch(url: string, options: RequestInit = {}) {
  const authorization = new Headers(options.headers).get('Authorization');
  const token = authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) throw new Error('Entre na sua conta para continuar.');
  const expiry = tokenExpiry(token);
  if (expiry !== null && expiry <= Date.now()) {
    sessionExpired(token);
    throw new Error('Sua sessão expirou.');
  }
  const response = await fetch(url, options);
  if (response.status === 401) {
    sessionExpired(token);
    throw new Error('Sua sessão expirou.');
  }
  if (response.status === 403) throw new Error('Você não tem permissão para realizar esta ação.');
  return response;
}

export interface Profile {
  id_user: string;
  username: string;
  email: string;
  role: string;
}

export async function getProfile(token: string): Promise<Profile> {
  const response = await protectedFetch(`${API_URL}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Não foi possível verificar sua sessão.');
  return response.json();
}
