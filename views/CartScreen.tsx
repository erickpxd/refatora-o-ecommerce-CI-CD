'use client'

import CartView from '@/views/CartView';
import { useRouter } from 'next/navigation';
import { useCartViewModel } from '@/viewModels/cartViewModel';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { salesService } from '@/services/salesService';
import { productService } from '@/services/productService';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

export default function CartScreen({ checkout = false }: { checkout?: boolean }) {
  const router = useRouter();
  const { items, totals, updateQuantity, removeItem, clearCart } = useCartViewModel();
  const { token, isAuthenticated } = useAuth();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const handleCheckout = async () => {
    if (!checkout) {
      router.push('/checkout');
      return;
    }
    if (!isAuthenticated || !token) return;
    setCheckoutLoading(true);
    setCheckoutError(null);
    // valida itens atuais com a API (existência e estoque)
    try {
      const validPayload: { productId: number; quantity: number }[] = [];
      let removedSomething = false;
      const sellers = new Set<string>();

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
          if (detail.owner?.email) sellers.add(detail.owner.email);
          validPayload.push({ productId: Number(item.id), quantity: qty });
        } catch {
          throw new Error('Não foi possível conferir o estoque. Tente novamente.');
        }
      }

      if (removedSomething) {
        setCheckoutError('Alguns itens foram removidos/ajustados por falta de estoque ou não existem mais.');
        setCheckoutLoading(false);
        return;
      }

      if (sellers.size > 1) {
        setCheckoutError('Finalize uma compra por vendedor. Volte ao carrinho e deixe apenas os produtos do vendedor desejado.');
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
      <CartView
        items={items}
        totals={totals}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
        onCheckout={handleCheckout}
        checkout={checkout}
        checkoutLoading={checkoutLoading}
        checkoutError={checkoutError}
        checkoutSuccess={checkoutSuccess}
        onCloseSuccess={() => setCheckoutSuccess(false)}
      />
  );
}
