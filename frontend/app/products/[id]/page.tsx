'use client'

import ProductDetailView from '@/views/ProductDetailView';
import { useProductDetailViewModel } from '@/viewModels/productDetailViewModel';
import { useCartViewModel } from '@/viewModels/cartViewModel';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { loginUrl } from '@/services/session';

interface ProductDetailPageProps {
  params: {
    id: string;
  };
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { token } = useAuth();
  const viewModel = useProductDetailViewModel(params.id);
  const { addItem } = useCartViewModel();

  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    if (!viewModel.product) return;
    if (viewModel.product.amount !== undefined && viewModel.product.amount <= 0) {
      return;
    }

    addItem({
      id: viewModel.product.id,
      name: viewModel.product.name,
      price: Number(viewModel.product.price),
      image: viewModel.product.image,
      amount: viewModel.product.amount,
    });
    setAdded(true);
  };

  return (
    <>
      {added && <p role="status" className="shell detail-feedback alert success">Produto adicionado ao carrinho.</p>}
      <ProductDetailView
        product={viewModel.product}
        loading={viewModel.loading}
        error={viewModel.error}
        averageRating={viewModel.averageRating}
        comment={viewModel.comment}
        rating={viewModel.rating}
        commentSubmission={viewModel.commentSubmission}
        ratingSubmission={viewModel.ratingSubmission}
        onCommentChange={viewModel.setComment}
        onRatingChange={viewModel.setRating}
        onSubmitComment={() => viewModel.submitComment(token ?? undefined)}
        onSubmitRating={() => viewModel.submitRating(token ?? undefined)}
        onAddToCart={handleAddToCart}
        loginHref={token ? undefined : loginUrl(typeof window === 'undefined' ? `/products/${params.id}` : window.location.pathname + window.location.search + window.location.hash)}
      />
    </>
  );
}
