'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const roles: Record<string, string> = { admin: 'Administrador', seller: 'Vendedor', user: 'Comprador' };

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  if (!user) return null;
  return <div className="shell form-page"><section className="panel">
    <p className="eyebrow">Minha conta</p><h1>{user.username}</h1>
    <dl className="profile-data"><div><dt>E-mail</dt><dd>{user.email}</dd></div><div><dt>Tipo de conta</dt><dd>{roles[user.role] ?? 'Conta Qatu'}</dd></div></dl>
    <div className="actions-row"><Link className="btn-primary" href="/orders">Meus pedidos</Link><button type="button" className="btn-secondary" onClick={() => { logout(); router.replace('/'); }}>Sair da conta</button></div>
  </section></div>;
}
