'use client';

import Link from 'next/link';
import type { CartItem } from '@/viewModels/cartViewModel';
import { money, ProductImage, StatePanel } from '@/components/market';

interface CartViewProps {
  items: CartItem[];
  totals: { subtotal: number; shipping: number; total: number };
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  checkout?: boolean;
  checkoutLoading?: boolean;
  checkoutError?: string | null;
  checkoutSuccess?: boolean;
  onCloseSuccess?: () => void;
}

export default function CartView({
  items, totals, onUpdateQuantity, onRemoveItem, onClearCart, onCheckout,
  checkout = false, checkoutLoading = false, checkoutError, checkoutSuccess = false, onCloseSuccess,
}: CartViewProps) {
  const title = checkout ? 'Finalizar compra' : 'Seu carrinho';
  return <section className="shell page-container">
    <nav className="breadcrumb" aria-label="Localização"><Link href="/">Início</Link><span>/</span>{checkout ? <Link href="/cart">Carrinho</Link> : <span>Carrinho</span>}</nav>
    <div className="header-row"><h1>{title}</h1>{items.length > 0 && !checkout && <button type="button" className="btn-secondary" onClick={onClearCart}>Esvaziar carrinho</button>}</div>
    {checkoutSuccess ? <div className="checkout-success"><StatePanel title="Compra realizada" message="Você pode acompanhar o andamento na sua conta.">
      <div className="actions-row"><Link href="/orders" className="btn-primary">Ver meus pedidos</Link><button type="button" className="btn-secondary" onClick={onCloseSuccess}>Fechar</button></div>
    </StatePanel></div> : <div className="cart-layout">
      <div className="cart-items">
        {items.length === 0 && <StatePanel title="Seu carrinho está vazio"><Link href="/products" className="btn-secondary">Explorar produtos</Link></StatePanel>}
        {items.map(item => <article className="panel cart-item" key={item.id}>
          <Link className="cart-thumb" href={`/products/${item.id}`} aria-label={`Ver ${item.name}`}><ProductImage name={item.name} src={item.image} /></Link>
          <div><h2 className="product-name"><Link href={`/products/${item.id}`}>{item.name}</Link></h2><p className="muted">{money(item.price)} por unidade</p>
            {checkout ? <p>Quantidade: {item.quantity}</p> : <div className="cart-qty">
              <button type="button" aria-label={`Diminuir quantidade de ${item.name}`} onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}>−</button>
              <input type="number" min="1" max={item.amount} value={item.quantity} aria-label={`Quantidade de ${item.name}`} onChange={event => { if (event.target.value) onUpdateQuantity(item.id, Number(event.target.value)); }} />
              <button type="button" aria-label={`Aumentar quantidade de ${item.name}`} disabled={item.amount !== undefined && item.quantity >= item.amount} onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}>+</button>
            </div>}
          </div>
          <div className="cart-item-price"><strong>{money(item.price * item.quantity)}</strong>{!checkout && <div><button type="button" className="link" onClick={() => onRemoveItem(item.id)}>Remover</button></div>}</div>
        </article>)}
      </div>
      <aside className="panel cart-summary">
        <h2>Resumo do pedido</h2>
        <dl><div><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div><div><dt>Frete estimado</dt><dd>{money(totals.shipping)}</dd></div><div><dt>Total estimado</dt><dd>{money(totals.total)}</dd></div></dl>
        <button type="button" className="btn-primary" disabled={!items.length || checkoutLoading} onClick={onCheckout}>{checkoutLoading ? 'Processando…' : checkout ? 'Confirmar compra' : 'Finalizar compra'}</button>
        {checkoutError && <p className="alert error" role="alert">{checkoutError}</p>}
      </aside>
    </div>}
  </section>;
}
