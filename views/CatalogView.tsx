'use client';

import { useCartViewModel } from '@/viewModels/cartViewModel';
import type { UnifiedProduct } from '@/viewModels/productViewModel';
import ProductView from './ProductView';

export default function CatalogGrid({ products }: { products: UnifiedProduct[] }) {
  const { addItem } = useCartViewModel();
  return <div className="product-grid">{products.map(product => <ProductView key={product.id} product={product} onAddToCart={addItem} />)}</div>;
}
