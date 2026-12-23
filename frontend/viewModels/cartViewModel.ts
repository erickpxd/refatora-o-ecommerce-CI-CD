'use client'

import { useEffect, useMemo, useState } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image?: string;
  amount?: number; // estoque disponível
  quantity: number;
}

export interface CartProductInput {
  id: string | number;
  name: string;
  price: number | string;
  image?: string;
  amount?: number;
}

const STORAGE_KEY = 'qatu-cart';
const CART_UPDATED = 'qatu:cart-updated';

const parseStorage = (): CartItem[] => {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as CartItem[]) : [];
  } catch (error) {
    console.error('Erro ao ler carrinho do localStorage', error);
    return [];
  }
};

export const useCartViewModel = () => {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(parseStorage());
    sync();
    window.addEventListener(CART_UPDATED, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CART_UPDATED, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const persist = (updater: (prev: CartItem[]) => CartItem[]) => {
    const next = updater(parseStorage());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setItems(next);
    window.dispatchEvent(new Event(CART_UPDATED));
  };

  const addItem = (product: CartProductInput, quantity: number = 1) => {
    persist((current) => {
      const id = product.id.toString();
      const existing = current.find((item) => item.id === id);
      const numericPrice = Number(product.price);
      const available = product.amount !== undefined ? Number(product.amount) : undefined;

      if (existing) {
        const nextQty = existing.quantity + quantity;
        const cappedQty = available !== undefined ? Math.min(nextQty, available) : nextQty;
        return current.map((item) =>
          item.id === id
            ? { ...item, quantity: cappedQty }
            : item,
        );
      }

      return [
        ...current,
        {
          id,
          name: product.name,
          price: numericPrice,
          image: product.image,
          amount: available,
          quantity: available === undefined ? quantity : Math.min(available, quantity),
        },
      ];
    });
  };

  const removeItem = (id: string) => {
    persist((current) => current.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }

    persist((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                item.amount !== undefined
                  ? Math.min(quantity, item.amount)
                  : quantity,
            }
          : item,
      ),
    );
  };

  const clearCart = () => persist(() => []);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
    const shipping = items.length > 0 ? 25 : 0;
    const total = subtotal + shipping;

    return { subtotal, shipping, total };
  }, [items]);

  const itemCount = useMemo(
    () => items.reduce((count, item) => count + item.quantity, 0),
    [items],
  );

  return {
    items,
    itemCount,
    totals,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };
};
