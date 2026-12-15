import Link from 'next/link';

export default function FooterView() {
  return <footer className="market-footer">
    <div className="shell footer-grid">
      <div><Link className="brand-logo" href="/" aria-label="Qatu, início">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/market/logo.png" alt="Qatu" width="104" height="32" />
      </Link><p>Descubra produtos e compre de vendedores em um só lugar.</p></div>
      <div><h2>Comprar</h2><Link href="/products">Todos os produtos</Link><Link href="/products?sort=offers">Ofertas</Link><Link href="/cart">Meu carrinho</Link></div>
      <div><h2>Minha conta</h2><Link href="/profile">Perfil</Link><Link href="/orders">Meus pedidos</Link></div>
      <div><h2>Vender no Qatu</h2><Link href="/seller/request">Cadastro de vendedor</Link><Link href="/seller/products">Meus anúncios</Link></div>
    </div>
    <div className="shell footer-end"><span>© {new Date().getFullYear()} Qatu</span><span>Brasil · Português</span></div>
  </footer>;
}
