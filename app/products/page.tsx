'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { categories, categoryLabel } from '@/models/categoryModel';
import { productService } from '@/services/productService';
import { toCatalogProducts, type UnifiedProduct } from '@/viewModels/productViewModel';
import { ProductSkeletons, StatePanel } from '@/components/market';
import CatalogGrid from '@/views/CatalogView';

const PAGE_SIZE = 12;
const sorts = {
  newest: ['created_at', 'desc'],
  priceAsc: ['price', 'asc'],
  priceDesc: ['price', 'desc'],
  rated: ['avaliation', 'desc'],
  offers: ['offers', 'desc'],
} as const;

const priceValue = (value: string | null) => value && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : undefined;

function Catalog() {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.get('q')?.trim() ?? '';
  const category = categories.find(item => item.value === params.get('category'))?.value ?? '';
  const value = params.get('sort');
  const sort = value && Object.hasOwn(sorts, value) ? value as keyof typeof sorts : 'newest';
  const page = Math.min(10000, Math.max(1, Math.floor(Number(params.get('page'))) || 1));
  const min = priceValue(params.get('min'));
  const max = priceValue(params.get('max'));
  const [result, setResult] = useState<{ key: string; products: UnifiedProduct[] | null; hasMore?: boolean }>({ key: '', products: [] });
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([query, category, sort, page, min, max, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    const filters = {
      pageSize: PAGE_SIZE,
      search: query || undefined,
      category: category || undefined,
      sortBy: sorts[sort][0], sortOrder: sorts[sort][1],
      priceMin: min, priceMax: max,
      signal: controller.signal,
    };
    productService.getAllProducts({ ...filters, page }).then(items => {
      if (controller.signal.aborted) return;
      const products = toCatalogProducts(items);
      setResult({ key, products, hasMore: false });
      if (items.length !== PAGE_SIZE) return;
      return productService.getAllProducts({ ...filters, page: page + 1 }).then(next => {
        if (!controller.signal.aborted) setResult({ key, products, hasMore: next.length > 0 });
      }).catch(() => {
        if (!controller.signal.aborted) setResult({ key, products, hasMore: true });
      });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ key, products: null });
    });
    return () => controller.abort();
  }, [key, query, category, sort, page, min, max]);

  function change(filters: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    if (!('page' in filters)) next.delete('page');
    for (const [name, content] of Object.entries(filters)) {
      if (content) next.set(name, content);
      else next.delete(name);
    }
    router.push(next.size ? `/products?${next}` : '/products');
  }

  function filterPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    change({ min: String(form.get('min')), max: String(form.get('max')) });
  }

  const products = result.key === key ? result.products : undefined;
  return <div className="shell catalog-page">
    <nav className="breadcrumb" aria-label="Localização"><Link href="/">Início</Link><span aria-hidden="true">/</span><span>Catálogo</span></nav>
    <h1>{query ? `Resultados para “${query}”` : sort === 'offers' ? 'Ofertas' : category ? categoryLabel(category) : 'Todos os produtos'}</h1>
    <div className="catalog-layout">
      <aside className="catalog-filters" aria-label="Filtros de produtos">
        <div className="filter-head"><h2>Filtros</h2><Link className="link" href="/products">Limpar filtros</Link></div>
        <label className="field">Categoria<select value={category} onChange={event => change({ category: event.target.value })}>
          <option value="">Todas as categorias</option>{categories.map(item => <option key={item.value} value={item.value}>{item.name}</option>)}
        </select></label>
        <form key={`${min}-${max}`} className="stacked-form price-filter" onSubmit={filterPrice}>
          <div className="price-fields"><label>Mínimo (R$)<input type="number" name="min" min="0" step=".01" defaultValue={min} /></label>
          <label>Máximo (R$)<input type="number" name="max" min={min ?? 0} step=".01" defaultValue={max} /></label></div>
          <button className="btn-secondary" type="submit">Aplicar preço</button>
        </form>
      </aside>
      <section aria-label="Resultados">
        <div className="catalog-toolbar">
          <p aria-live="polite">{products?.length ? `Página ${page} · ${products.length} ${products.length === 1 ? 'produto' : 'produtos'}` : ''}</p>
          <label className="field sorting">Ordenar por<select value={sort} onChange={event => change({ sort: event.target.value })}>
            <option value="newest">Mais recentes</option><option value="priceAsc">Menor preço</option><option value="priceDesc">Maior preço</option>
            <option value="rated">Melhor avaliação</option><option value="offers">Em oferta</option>
          </select></label>
        </div>
        {products === undefined ? <ProductSkeletons count={6} /> : products === null ? <StatePanel title="Não foi possível abrir o catálogo"><button className="btn-secondary" onClick={() => setAttempt(n => n + 1)}>Tentar novamente</button></StatePanel>
          : products.length ? <CatalogGrid products={products} /> : <StatePanel title="Nenhum produto encontrado" message="Experimente outra busca ou ajuste os filtros."><Link href="/products" className="btn-secondary">Limpar filtros</Link></StatePanel>}
        {products && (page > 1 || result.hasMore) && <nav className="pagination" aria-label="Páginas do catálogo">
          <button className="btn-secondary" disabled={page <= 1} onClick={() => change({ page: String(page - 1) })}>Anterior</button>
          <span aria-current="page">Página {page}</span>
          <button className="btn-secondary" disabled={!result.hasMore} onClick={() => change({ page: String(page + 1) })}>Próxima</button>
        </nav>}
      </section>
    </div>
  </div>;
}

export default function ProductsPage() {
  return <Suspense fallback={<div className="shell catalog-page"><ProductSkeletons /></div>}><Catalog /></Suspense>;
}
