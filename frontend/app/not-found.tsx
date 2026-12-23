import Link from 'next/link';
import { StatePanel } from '@/components/market';

export default function NotFound() {
  return <div className="page-container"><StatePanel title="Página não encontrada" message="Confira o endereço ou explore o catálogo."><Link className="btn-primary" href="/products">Ver catálogo</Link></StatePanel></div>;
}
