'use client'

import CartView from '@/views/CartView';
import { useCartViewModel } from '@/viewModels/cartViewModel';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { salesService } from '@/services/salesService';
import { productService } from '@/services/productService';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

export default function CartPage() {
  const { items, totals, updateQuantity, removeItem, clearCart } = useCartViewModel();
  const { token, isAuthenticated } = useAuth();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const handleCheckout = async () => {
    if (!isAuthenticated || !token) {
      setCheckoutError('Faça login para finalizar a compra.');
      return;
    }
    setCheckoutLoading(true);
    setCheckoutError(null);
    // valida itens atuais com a API (existência e estoque)
    try {
      const validPayload: { productId: number; quantity: number }[] = [];
      let removedSomething = false;

      for (const item of items) {
        try {
          const detail = await productService.getProductById(item.id);
          const available = detail.amount ?? 0;
          if (available <= 0) {
            removeItem(item.id);
            removedSomething = true;
            continue;
          }
          const qty = Math.min(item.quantity, available);
          if (qty !== item.quantity) {
            updateQuantity(item.id, qty);
            removedSomething = true;
          }
          validPayload.push({ productId: Number(item.id), quantity: qty });
        } catch (err) {
          removeItem(item.id);
          removedSomething = true;
        }
      }

      if (removedSomething) {
        setCheckoutError('Alguns itens foram removidos/ajustados por falta de estoque ou não existem mais.');
        setCheckoutLoading(false);
        return;
      }

      if (validPayload.length === 0) {
        setCheckoutError('Carrinho vazio ou itens inválidos.');
        setCheckoutLoading(false);
        return;
      }

      await salesService.purchase(validPayload, token);
      clearCart();
      window.dispatchEvent(new Event(PRODUCTS_UPDATED_EVENT));
      setCheckoutSuccess(true);
    } catch (err: any) {
      setCheckoutError(err.message || 'Erro ao processar compra.');
    } finally {
      setCheckoutLoading(false);
    }
  };
    return (
    <div>
      <div className="page-container" style={{ paddingTop: '16px' }}>
        <Link href="/" className="btn-secondary" style={{ display: 'inline-flex', marginBottom: '12px' }}>
          ← Voltar para home
        </Link>
      </div>
      <CartView
        items={items}
        totals={totals}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
        onCheckout={handleCheckout}
        checkoutLoading={checkoutLoading}
        checkoutError={checkoutError}
        checkoutSuccess={checkoutSuccess}
        onCloseSuccess={() => setCheckoutSuccess(false)}
      />
    </div>
  );
}
