'use client'

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreateProductPayload,
  productService,
} from '@/services/productService';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

export const FORM_CATEGORIES = [
  { value: 'ELECTRONICS', label: 'Eletrônicos' },
  { value: 'CLOTHING', label: 'Vestuário' },
  { value: 'FOOD', label: 'Alimentos' },
  { value: 'OTHER', label: 'Outros' },
];

const emptyForm: CreateProductPayload = {
  name: '',
  description: '',
  price: 0,
  amount: 1,
  category: 'ELECTRONICS',
  imageUrl: '',
  avaliation: 0,
};

export const useProductFormViewModel = (productId?: string) => {
  const [formData, setFormData] = useState<CreateProductPayload>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isEditMode = useMemo(() => Boolean(productId), [productId]);

  const loadProduct = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setError(null);

    try {
      const detail = await productService.getProductById(productId);
      setFormData({
        name: detail.name,
        description: detail.description,
        price: Number(detail.price) || 0,
        amount: detail.amount ?? 1,
        category: detail.category,
        imageUrl: detail.image || '',
        avaliation: detail.avaliation ?? 0,
      });
    } catch (err: any) {
      setError(err.message || 'Não foi possível carregar o produto.');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (productId) {
      loadProduct();
    } else {
      setFormData(emptyForm);
    }
  }, [productId, loadProduct]);

  const updateField = <K extends keyof CreateProductPayload>(
    field: K,
    value: CreateProductPayload[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      updateField('imageUrl', (reader.result as string) || '');
    };
    reader.readAsDataURL(file);
  };

  const submit = async (token?: string) => {
    if (!token) {
      setError('Você precisa estar logado para enviar o formulário.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (isEditMode && productId) {
        await productService.updateProduct(productId, formData, token);
        setSuccessMessage('Produto atualizado com sucesso!');
      } else {
        await productService.createProduct(formData, token);
        setSuccessMessage('Produto anunciado com sucesso!');
        setFormData(emptyForm);
      }
      window.dispatchEvent(new Event(PRODUCTS_UPDATED_EVENT));
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar produto.');
    } finally {
      setLoading(false);
    }
  };

  return {
    formData,
    loading,
    error,
    successMessage,
    isEditMode,
    updateField,
    handleImageUpload,
    submit,
  };
};
