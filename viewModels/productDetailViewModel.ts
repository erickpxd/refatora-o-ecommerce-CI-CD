'use client'

import { useCallback, useEffect, useState } from 'react';
import {
  AverageRatingResponse,
  ProductDetail,
  productService,
} from '@/services/productService';

export interface SubmissionState {
  loading: boolean;
  error: string | null;
  success: string | null;
}

const initialSubmission: SubmissionState = {
  loading: false,
  error: null,
  success: null,
};

export const useProductDetailViewModel = (productId: string | number) => {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [averageRating, setAverageRating] = useState<AverageRatingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [commentSubmission, setCommentSubmission] = useState<SubmissionState>(
    initialSubmission,
  );
  const [ratingSubmission, setRatingSubmission] = useState<SubmissionState>(
    initialSubmission,
  );

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const detail = await productService.getProductById(productId);
      setProduct(detail);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao carregar produto');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const loadAverageRating = useCallback(async () => {
    try {
      const average = await productService.getAverageRating(productId);
      setAverageRating(average);
    } catch (err) {
      console.warn('Não foi possível carregar média de avaliações', err);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
    loadAverageRating();
  }, [loadProduct, loadAverageRating]);

  const submitComment = async (token?: string) => {
    if (!token) {
      setCommentSubmission({
        loading: false,
        error: 'É necessário estar logado para comentar.',
        success: null,
      });
      return;
    }

    if (!comment.trim()) {
      setCommentSubmission({
        loading: false,
        error: 'Digite um comentário antes de enviar.',
        success: null,
      });
      return;
    }

    setCommentSubmission({ loading: true, error: null, success: null });

    try {
      const response = await productService.addComment(
        productId,
        { content: comment },
        token,
      );

      const formattedComment = {
        id: response.id?.toString() ?? crypto.randomUUID(),
        content: response.content ?? response.comment ?? comment,
        createdAt: response.created_at ?? new Date().toISOString(),
        author: response.user?.username ?? 'Você',
      };

      setProduct((current) =>
        current
          ? { ...current, comments: [formattedComment, ...current.comments] }
          : current,
      );

      setComment('');
      setCommentSubmission({
        loading: false,
        error: null,
        success: 'Comentário enviado com sucesso!',
      });
    } catch (err: any) {
      setCommentSubmission({
        loading: false,
        error: err.message || 'Erro ao enviar comentário',
        success: null,
      });
    }
  };

  const submitRating = async (token?: string) => {
    if (!token) {
      setRatingSubmission({
        loading: false,
        error: 'Faça login para avaliar produtos.',
        success: null,
      });
      return;
    }

    setRatingSubmission({ loading: true, error: null, success: null });

    try {
      await productService.addRating(
        productId,
        { rating },
        token,
      );
      setRatingSubmission({
        loading: false,
        error: null,
        success: 'Avaliação registrada com sucesso!',
      });
      await loadAverageRating();
    } catch (err: any) {
      setRatingSubmission({
        loading: false,
        error: err.message || 'Erro ao enviar avaliação',
        success: null,
      });
    }
  };

  return {
    product,
    averageRating,
    loading,
    error,
    comment,
    rating,
    commentSubmission,
    ratingSubmission,
    setComment,
    setRating,
    submitComment,
    submitRating,
    reload: () => {
      loadProduct();
      loadAverageRating();
    },
  };
};
