'use client';

import { StatePanel } from '@/components/market';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="page-container"><StatePanel title="Não foi possível abrir esta página"><button className="btn-primary" onClick={reset}>Tentar novamente</button></StatePanel></div>;
}
