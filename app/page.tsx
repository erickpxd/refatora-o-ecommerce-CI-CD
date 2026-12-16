'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon, ProductSkeletons, SectionHeading, StatePanel, type IconName } from '@/components/market';
import { categories } from '@/models/categoryModel';
import { productService } from '@/services/productService';
import { toCatalogProducts, type UnifiedProduct } from '@/viewModels/productViewModel';
import CatalogGrid from '@/views/CatalogView';
import { PRODUCTS_UPDATED_EVENT } from '@/constants/events';

const sections = [
  { key: 'featured', title: 'Produtos em destaque', description: 'Explore uma seleção do catálogo Qatu.', href: '/products', sort: 'avaliation' },
  { key: 'offers', title: 'Ofertas e promoções', description: 'Produtos com preço reduzido.', href: '/products?sort=offers', sort: 'offers' },
  { key: 'new', title: 'Chegaram agora', description: 'Os anúncios mais recentes do marketplace.', href: '/products?sort=newest', sort: 'created_at' },
] as const;
const icons: IconName[] = ['laptop', 'shirt', 'cup', 'home'];

export default function Home() {
  const [products, setProducts] = useState<Partial<Record<(typeof sections)[number]['key'], UnifiedProduct[] | null>>>({});
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      const results = await Promise.allSettled(sections.map(section => productService.getAllProducts({
        pageSize: section.key === 'featured' ? 40 : 12, sortBy: section.sort, sortOrder: 'desc', signal: controller.signal,
      })));
      if (controller.signal.aborted) return;
      const selected = new Set<string | number>();
      const next = Object.fromEntries(results.map((result, index) => {
        if (result.status !== 'fulfilled') return [sections[index].key, null];
        const available = toCatalogProducts(result.value).filter(item => !selected.has(item.id));
        const varied = index === 0 ? categories.flatMap(category => {
          const item = available.find(product => product.category === category.value);
          return item ? [item] : [];
        }) : [];
        const items = [...new Map([...varied, ...available].map(item => [item.id, item])).values()].slice(0, 4);
        items.forEach(item => selected.add(item.id));
        return [sections[index].key, items];
      }));
      setProducts(next);
    };
    const invalidate = () => setRefresh(value => value + 1);
    void load();
    window.addEventListener(PRODUCTS_UPDATED_EVENT, invalidate);
    return () => {
      controller.abort();
      window.removeEventListener(PRODUCTS_UPDATED_EVENT, invalidate);
    };
  }, [refresh]);

  return <div className="shell home">
    <section className="market-hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">Marketplace Qatu</p>
        <h1 id="hero-title">Encontre o que<br className="hero-break" /> combina com você.</h1>
        <p>Da tecnologia aos itens para casa, descubra produtos para o seu dia a dia em um só lugar.</p>
        <Link className="btn-primary" href="/products">Explorar produtos <Icon name="arrow" size={19} /></Link>
      </div>
      <div className="hero-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/market/hero.webp" alt="Fone de ouvido rosa, mochila e tênis sobre expositores em tons rosados" fetchPriority="high" width="1120" height="840" />
      </div>
    </section>

    <section className="summer-offers" aria-labelledby="summer-offers-title">
      <div>
        <h2 id="summer-offers-title">Saldos de Verão</h2>
        <p>Encontre produtos com descontos em tecnologia, moda e mais.</p>
      </div>
      <Link className="btn-primary" href="/products?sort=offers">
        Ver ofertas <Icon name="arrow" size={17} />
      </Link>
    </section>

    <section className="home-section" aria-labelledby="categories-title">
      <h2 id="categories-title">Navegue por categoria</h2>
      <div className="popular-grid">
        {categories.map((category, index) => <Link key={category.value} className="popular-category" href={`/products?category=${category.value}`} data-category={category.value}>
          <span className="category-icon"><Icon name={icons[index]} size={24} /></span><strong>{category.name}</strong><Icon name="arrow" size={17} />
        </Link>)}
      </div>
    </section>

    {sections.map(section => {
      const items = products[section.key];
      return <section key={section.key} className="home-section">
        <SectionHeading title={section.title} description={section.description} href={section.href} action="Ver todos" />
        {items === undefined ? <ProductSkeletons /> : items === null ? <StatePanel title="Não foi possível carregar" message="Verifique sua conexão e tente novamente."><button className="btn-secondary" onClick={() => setRefresh(value => value + 1)}>Tentar novamente</button></StatePanel>
          : items.length ? <CatalogGrid products={items} />
          : <StatePanel title={section.key === 'offers' ? 'Nenhuma oferta no momento' : 'Nenhum produto nesta seleção'} message="As novidades aparecem aqui assim que forem publicadas." />}
      </section>;
    })}

    <section className="seller-promo">
      <span className="seller-promo-icon"><Icon name="storefront" size={30} /></span><div><h2>Abra sua loja no Qatu</h2><p>Cadastre-se como vendedor para publicar e gerenciar seus anúncios.</p></div>
      <Link href="/seller/request" className="btn-primary">Quero vender <Icon name="arrow" size={17} /></Link>
    </section>
  </div>;
}
