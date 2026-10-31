'use client'

// Category ViewModel - MVVM Architecture
import { useState, useEffect } from 'react';
import { CategoryModel, Category } from '@/models/categoryModel';

// Hook para usar o ViewModel (padrão MVVM com React)
export const useCategoryViewModel = () => {
  const [model] = useState(() => new CategoryModel());
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  // Carregar categorias do Model
  useEffect(() => {
    const allCategories = model.getCategories();
    setCategories(allCategories);
  }, [model]);

  const selectCategory = (categoryId: number): Category | null => {
    const category = model.getCategoryById(categoryId);
    if (category) {
      setSelectedCategory(category);
      return category;
    }
    return null;
  };

  const clearSelection = () => {
    setSelectedCategory(null);
  };

  return {
    categories,
    selectedCategory,
    selectCategory,
    clearSelection
  };
};
