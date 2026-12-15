'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getPurchases, type Purchase } from '@/services/salesService';
import { money, ProductSkeletons, StatePanel } from '@/components/market';

const statuses = { PENDING: 'Pendente', APPROVED: 'Aprovado', REJECTED: 'Recusado' };
export default function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Purchase[] | null>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    getPurchases(token, controller.signal).then(setOrders).catch(() => { if (!controller.signal.aborted) setOrders(null); });
    return () => controller.abort();
  }, [token, retry]);
  return <div className="shell page-container"><h1>Meus pedidos</h1><div className="orders-grid">
    {orders === undefined ? <ProductSkeletons count={2} /> : orders === null ? <StatePanel title="Não foi possível carregar os pedidos"><button className="btn-secondary" onClick={() => { setOrders(undefined); setRetry(value => value + 1); }}>Tentar novamente</button></StatePanel>
      : orders.length === 0 ? <StatePanel title="Você ainda não tem pedidos"><Link href="/products" className="btn-primary">Explorar produtos</Link></StatePanel>
      : orders.map(order => <article className="panel" key={order.id}>
        <div className="header-row"><h2>Pedido #{order.id}</h2><span className={`badge status-${order.status.toLowerCase()}`}>{statuses[order.status]}</span></div>
        <p className="muted">{new Date(order.createdAt).toLocaleDateString('pt-BR')} · {order.sellerName}</p>
        <ul className="order-items">{order.products.map(product => <li key={product.productId}><Link href={`/products/${product.productId}`}>{product.quantity} × {product.productName}</Link><strong>{money(product.productPrice * product.quantity / 100)}</strong></li>)}</ul>
      </article>)}
  </div></div>;
}
