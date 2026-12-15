'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

const paths = {
  search: 'M21 21l-4.3-4.3m1.3-5.2a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  bag: 'M4 8h16l1 13H3L4 8Zm4 2V6a4 4 0 0 1 8 0v4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chevron: 'm6 9 6 6 6-6',
  box: 'm3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5',
  laptop: 'M5 17V5h14v12M2 17h20l-2 3H4l-2-3Z',
  shirt: 'm8 4-5 3 2 5 3-1v9h8v-9l3 1 2-5-5-3a4 4 0 0 1-8 0Z',
  cup: 'M3 8h14v4a7 7 0 0 1-14 0V8Zm14 1h2a2 2 0 1 1 0 4h-2M2 21h17M8 2v3m4-3v3',
  home: 'm3 11 9-8 9 8m-2-2v12H5V9m5 12v-7h4v7',
  storefront: 'M3 10l2-6h14l2 6m-18 0v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0v-2M5 15v6h14v-6M3 10h18',
};

export type IconName = keyof typeof paths;
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = (value: number | string) => currency.format(Number(value));

export function ProductImage({ src, name, priority = false }: { src?: string; name: string; priority?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || src === failedSrc) return <div className="media-fallback" role="img" aria-label={`Imagem indisponível para ${name}`}><Icon name="box" size={32} /><span>Imagem indisponível</span></div>;
  // eslint-disable-next-line @next/next/no-img-element -- Product URLs include user uploads and stored data URIs.
  return <img src={src} alt={name} loading={priority ? 'eager' : 'lazy'} decoding="async" onError={() => setFailedSrc(src)} />;
}

export function SectionHeading({ title, description, href, action }: { title: string; description?: string; href?: string; action?: string }) {
  return <div className="section-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{href && action && <Link className="text-action" href={href}>{action} <Icon name="arrow" size={16} /></Link>}</div>;
}

export function StatePanel({ title, message, children }: { title: string; message?: string; children?: ReactNode }) {
  return <div className="state-panel"><Icon name="box" size={28} /><h2>{title}</h2>{message && <p>{message}</p>}{children}</div>;
}

export function ProductSkeletons({ count = 4 }: { count?: number }) {
  return <div className="product-grid" role="status" aria-label="Carregando produtos">
    {Array.from({ length: count }, (_, i) => <div key={i} className="product-card skeleton-card" aria-hidden="true"><div className="skeleton skeleton-media" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line short" /></div>)}
  </div>;
}
