'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { UnifiedProduct } from '@/viewModels/productViewModel';
import { categoryLabel } from '@/models/categoryModel';
import { Icon, money, ProductImage } from '@/components/market';

interface ProductViewProps {
  product: UnifiedProduct;
  onAddToCart: (product: UnifiedProduct) => void;
}

export default function ProductView({ product, onAddToCart }: ProductViewProps) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const soldOut = product.amount !== undefined && product.amount <= 0;
  const discount = product.originalPrice && product.originalPrice > Number(product.price)
    ? Math.round((1 - Number(product.price) / product.originalPrice) * 100) : 0;

  return <article className="product-card">
    <Link className="product-media" href={`/products/${product.id}`} aria-label={`Ver item: ${product.name}`}>
      <ProductImage src={product.image} name={product.name} />
      {discount > 0 && <span className="discount">−{discount}%</span>}
    </Link>
    <div className="product-content">
      <p className="product-category">{categoryLabel(product.category)}</p>
      <h3 className="product-name"><Link href={`/products/${product.id}`}>{product.name}</Link></h3>
      {product.sellerName && <p className="product-seller">{product.sellerName}</p>}
      <div className="product-price">
        {discount > 0 && <del aria-label="Preço anterior">{money(product.originalPrice!)}</del>}
        <strong>{money(product.price)}</strong>
      </div>
      <button type="button" className="btn-secondary add-product" disabled={soldOut} onClick={() => {
        onAddToCart(product);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1400);
      }}><Icon name="bag" size={16} />{soldOut ? 'Esgotado' : added ? 'Adicionado' : 'Adicionar ao carrinho'}</button>
      <span className="sr-only" role="status">{added ? `${product.name} foi adicionado ao carrinho.` : ''}</span>
    </div>
  </article>;
}
