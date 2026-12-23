'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { safeReturn } from '@/services/session';
import { useAuthViewModel } from '@/viewModels/authViewModel';

function AccountForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { login, user, ready } = useAuth();
  const { signIn, signUp, loading, error, clearMessages } = useAuthViewModel();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const returnTo = safeReturn(params.get('returnTo'));

  useEffect(() => { if (ready && user) router.replace(returnTo); }, [ready, user, returnTo, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const credentials = { email: String(fields.get('email')).trim(), password: String(fields.get('password')) };
    const session = mode === 'register'
      ? await signUp({ ...credentials, username: String(fields.get('username')).trim() })
      : await signIn(credentials);
    if (session) login(session);
  }

  return <div className="shell auth-layout">
    <aside className="auth-art"><div><span className="eyebrow">Sua conta Qatu</span><h2>O que você procura está aqui.</h2></div></aside>
    <section className="auth-panel">
      <div className="segmented" aria-label="Acesso à conta">
        <button type="button" aria-pressed={mode === 'login'} onClick={() => { setMode('login'); clearMessages(); }}>Entrar</button>
        <button type="button" aria-pressed={mode === 'register'} onClick={() => { setMode('register'); clearMessages(); }}>Criar conta</button>
      </div>
      <h1>{mode === 'register' ? 'Crie sua conta' : 'Acesse sua conta'}</h1>
      <p>{mode === 'register' ? 'Cadastre-se para comprar e acompanhar seus pedidos.' : 'Entre para acessar seus pedidos e anúncios.'}</p>
      {params.get('expired') === '1' && <p className="alert info" role="status">Sua sessão expirou. Entre de novo para continuar.</p>}
      {error && <p className="alert error auth-error" role="alert">{error}</p>}
      <form className="stacked-form" onSubmit={handleSubmit} key={mode}>
        {mode === 'register' && <label htmlFor="register-username">Nome<input id="register-username" name="username" autoComplete="name" required /></label>}
        <label htmlFor={`${mode}-email`}>E-mail<input id={`${mode}-email`} name="email" type="email" autoComplete="email" required /></label>
        <label htmlFor={`${mode}-password`}>Senha<input id={`${mode}-password`} name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 6 : undefined} required /></label>
        <button className="btn-primary" type="submit" disabled={loading || !ready}>{loading ? 'Aguarde…' : mode === 'register' ? 'Criar minha conta' : 'Entrar na conta'}</button>
      </form>
    </section>
  </div>;
}

export default function LoginPage() {
  return <Suspense fallback={<p className="page-container" role="status">Carregando…</p>}><AccountForm /></Suspense>;
}
