'use client'

// Auth ViewModel - MVVM Architecture
import { useState } from 'react';
import { authService, LoginData, RegisterData, AuthResponse } from '@/services/authService';

export const useAuthViewModel = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const signIn = async (loginData: LoginData): Promise<AuthResponse | null> => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await authService.signIn(loginData);
      return response;
    } catch (err: any) {
      setError(err.message || 'Erro ao fazer login');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (registerData: RegisterData): Promise<AuthResponse | null> => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await authService.signUp(registerData);
      setSuccessMessage('Conta criada com sucesso! Faça login com suas credenciais.');
      return response;
    } catch (err: any) {
      setError(err.message || 'Erro ao registrar');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  return {
    loading,
    error,
    successMessage,
    signIn,
    signUp,
    clearMessages,
  };
};

