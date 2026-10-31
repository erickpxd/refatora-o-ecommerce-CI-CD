'use client'

// Auth Modal View - MVVM Architecture
import { useState } from 'react';
import { LoginData, RegisterData } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';
import { useAuthViewModel } from '@/viewModels/authViewModel';

interface AuthModalViewProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModalView({ isOpen, onClose }: AuthModalViewProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const { login } = useAuth();
  
  // ViewModel (lógica de apresentação)
  const { loading, error, successMessage, signIn, signUp, clearMessages } = useAuthViewModel();

  // Login form
  const [loginData, setLoginData] = useState<LoginData>({
    email: '',
    password: '',
  });

  // Register form
  const [registerData, setRegisterData] = useState<RegisterData>({
    username: '',
    email: '',
    password: '',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const response = await signIn(loginData);
    if (response) {
      login(response);
      onClose();
      // Reset form
      setLoginData({ email: '', password: '' });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    const response = await signUp(registerData);
    if (response) {
      // Após registrar com sucesso, muda para a aba de login
      setActiveTab('login');
      // Preenche o email no formulário de login
      setLoginData({ email: registerData.email, password: '' });
      // Reset register form
      setRegisterData({ username: '', email: '', password: '' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>

        <div className="auth-modal-tabs">
          <button
            className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('login');
              clearMessages();
            }}
          >
            Login
          </button>
          <button
            className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('register');
              clearMessages();
            }}
          >
            Registrar
          </button>
        </div>

        {error && (
          <div className="auth-error">
            <i className="fas fa-exclamation-circle"></i>
            {error}
          </div>
        )}
        
        {successMessage && (
          <div className="auth-success">
            <i className="fas fa-check-circle"></i>
            {successMessage}
          </div>
        )}

        <div className="auth-modal-content">
          {activeTab === 'login' ? (
            <form onSubmit={handleLogin} className="auth-form">
              <div className="auth-form-group">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  placeholder="seu@email.com"
                  required
                />
              </div>
              <div className="auth-form-group">
                <label htmlFor="login-password">Senha</label>
                <input
                  id="login-password"
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>
              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Entrando...
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt"></i> Entrar
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="auth-form">
              <div className="auth-form-group">
                <label htmlFor="register-username">Nome de Usuário</label>
                <input
                  id="register-username"
                  type="text"
                  value={registerData.username}
                  onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                  placeholder="seu_usuario"
                  required
                />
              </div>
              <div className="auth-form-group">
                <label htmlFor="register-email">Email</label>
                <input
                  id="register-email"
                  type="email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                  placeholder="seu@email.com"
                  required
                />
              </div>
              <div className="auth-form-group">
                <label htmlFor="register-password">Senha</label>
                <input
                  id="register-password"
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Registrando...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-plus"></i> Registrar
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

