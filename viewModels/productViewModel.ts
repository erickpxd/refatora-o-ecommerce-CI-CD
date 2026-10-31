'use client'

// Product ViewModel - MVVM Architecture
// Agora usa apenas a API - dados mockados removidos
import { Product } from '@/models/productModel';
import { enrichProductWithImage, productService } from '@/services/productService';
import { useCallback, useEffect, useState } from 'react';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

// Interface unificada para produto (compatível com API)
export interface UnifiedProduct extends Product {
  id: string | number;
  price: string | number;
  amount?: number;
  avaliation?: number;
}

// Hook para usar o ViewModel (padrão MVVM com React)
export const useProductViewModel = () => {
  const [products, setProducts] = useState<UnifiedProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<UnifiedProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Estados de paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);

  // Carregar produtos da API com paginação e filtros
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Consumir API real com parâmetros de paginação e filtros
      const apiProducts = await productService.getAllProducts({
        page: currentPage,
        pageSize,
        category: selectedCategory || undefined,
        search: searchQuery || undefined,
      });
      
      // Adicionar imagens mockadas aos produtos da API
      const productsWithImages = apiProducts.map(product => 
        enrichProductWithImage(product)
      );

      // Converter para formato unificado
      const unifiedProducts: UnifiedProduct[] = productsWithImages.map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        image: product.image,
        amount: product.amount,
        avaliation: product.avaliation,
      }));

      setProducts(unifiedProducts);
      setFilteredProducts(unifiedProducts);
      
      // Verificar se há mais páginas (se retornou menos que pageSize, não há mais)
      setHasMore(apiProducts.length === pageSize);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar produtos da API');
      console.error('Erro ao carregar produtos da API:', err);
      
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, selectedCategory, searchQuery]);

  // Recarregar produtos quando page, category ou search mudar
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const refreshHandler = () => loadProducts();
    window.addEventListener(PRODUCTS_UPDATED_EVENT, refreshHandler);
    window.addEventListener('focus', refreshHandler);
    return () => {
      window.removeEventListener(PRODUCTS_UPDATED_EVENT, refreshHandler);
      window.removeEventListener('focus', refreshHandler);
    };
  }, [loadProducts]);

  // Funções de busca e filtro (agora usam a API)
  const searchProducts = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory(null);
    setCurrentPage(1); // Reset para primeira página ao buscar
  };

  const filterByCategory = (category: string) => {
    setSelectedCategory(category.toUpperCase());
    setSearchQuery('');
    setCurrentPage(1); // Reset para primeira página ao filtrar
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setCurrentPage(1); // Reset para primeira página ao limpar filtros
  };

  // Funções de navegação de paginação
  const nextPage = () => {
    if (hasMore) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1) {
      setCurrentPage(page);
    }
  };

  return {
    products,
    filteredProducts,
    searchQuery,
    selectedCategory,
    loading,
    error,
    searchProducts,
    filterByCategory,
    clearFilters,
    // Paginação
    currentPage,
    pageSize,
    hasMore,
    nextPage,
    prevPage,
    goToPage,
  };
};
