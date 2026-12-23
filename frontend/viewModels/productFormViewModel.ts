'use client'

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreateProductPayload,
  productService,
} from '@/services/productService';
import { categories } from '@/models/categoryModel';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

export const FORM_CATEGORIES = categories.map(({ value, name }) => ({ value, label: name }));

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
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8_000_000) {
      setError('Selecione uma foto JPG, PNG ou WEBP de até 8 MB.');
      return;
    }

    setError(null);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      try {
        if (!context) throw new Error();
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      } finally {
        bitmap.close();
      }
      const encoded = canvas.toDataURL('image/webp', 0.76);
      const image = encoded.length < 90_000 ? encoded : canvas.toDataURL('image/webp', 0.48);
      if (image.length >= 90_000 || !image.startsWith('data:image/webp;')) {
        setError('A foto ficou grande demais para enviar. Selecione uma imagem menor.');
        return;
      }
      updateField('imageUrl', image);
    } catch {
      setError('Não foi possível abrir a imagem selecionada.');
    }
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
