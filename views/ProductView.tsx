'use client'

// Product View - MVVM Architecture
import Link from 'next/link';
import type { UnifiedProduct } from '@/viewModels/productViewModel';
import { PLACEHOLDER_IMAGE } from '@/services/productService';

interface ProductViewProps {
  product: UnifiedProduct;
  onAddToCart: (product: UnifiedProduct) => void;
}

export default function ProductView({ product, onAddToCart }: ProductViewProps) {
  const imageSrc = product.image || PLACEHOLDER_IMAGE;
  const priceLabel = Number(product.price).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  const outOfStock = product.amount !== undefined && product.amount <= 0;

  return (
    <div className="product-card">
      <div className="product-image">
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          width={280}
          height={250}
          style={{ objectFit: 'cover', width: '100%', height: '100%' }}
          onError={(event) => {
            const target = event.target as HTMLImageElement;
            target.src = PLACEHOLDER_IMAGE;
          }}
        />
      </div>
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-price">{priceLabel}</div>
        <div className="product-actions">
          <button 
            className={`btn-product ${outOfStock ? 'btn-disabled' : ''}`} 
            onClick={() => !outOfStock && onAddToCart(product)}
            disabled={outOfStock}
          >
            {outOfStock ? 'Sem estoque' : 'Adicionar ao carrinho'}
          </button>
          <Link href={`/products/${product.id}`} className="product-link">
            Ver item
          </Link>
        </div>
      </div>
    </div>
  );
}
