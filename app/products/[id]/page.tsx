'use client'

import ProductDetailView from '@/views/ProductDetailView';
import { useProductDetailViewModel } from '@/viewModels/productDetailViewModel';
import { useCartViewModel } from '@/viewModels/cartViewModel';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import Link from 'next/link';

interface ProductDetailPageProps {
  params: {
    id: string;
  };
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { token } = useAuth();
  const viewModel = useProductDetailViewModel(params.id);
  const { addItem } = useCartViewModel();

  // Scroll to top when navigating directly to a produto
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [params.id]);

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
  };

  return (
    <>
      <div className="page-container" style={{ paddingTop: '20px' }}>
        <Link href="/" className="btn-secondary" style={{ marginBottom: '12px', display: 'inline-flex' }}>
          ← Voltar para home
        </Link>
      </div>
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
      />
    </>
  );
}
