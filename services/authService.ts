// Auth Service - Comunicação com API Backend
import { API_URL } from './api';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  id: string;
  email: string;
  username: string;
  role: string;
  access_token: string;
}

export const authService = {
  async signIn(data: LoginData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(response.status === 409 || response.status === 401 ? 'E-mail ou senha incorretos.' : 'Não foi possível entrar. Tente novamente.');
    }

    return await response.json();
  },

  async signUp(data: RegisterData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(response.status === 409 ? 'Não foi possível cadastrar com esse e-mail.' : 'Confira os dados do cadastro e tente novamente.');
    }

    return await response.json();
  },
};

