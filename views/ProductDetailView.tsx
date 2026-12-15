import Link from 'next/link';
import { type AverageRatingResponse, type ProductDetail } from '@/services/productService';
import { type SubmissionState } from '@/viewModels/productDetailViewModel';
import { Icon, money, ProductImage, StatePanel } from '@/components/market';
import { categoryLabel } from '@/models/categoryModel';

interface ProductDetailViewProps {
  product: ProductDetail | null;
  loading: boolean;
  error: string | null;
  averageRating: AverageRatingResponse | null;
  comment: string;
  rating: number;
  commentSubmission: SubmissionState;
  ratingSubmission: SubmissionState;
  onCommentChange: (value: string) => void;
  onRatingChange: (value: number) => void;
  onSubmitComment: () => void;
  onSubmitRating: () => void;
  onAddToCart?: () => void;
  loginHref?: string;
}

export default function ProductDetailView({
  product, loading, error, averageRating, comment, rating, commentSubmission, ratingSubmission,
  onCommentChange, onRatingChange, onSubmitComment, onSubmitRating, onAddToCart, loginHref,
}: ProductDetailViewProps) {
  if (loading) return <section className="shell detail-grid" role="status" aria-label="Carregando produto"><div className="skeleton detail-image" /><div className="skeleton detail-summary" /></section>;
  if (error || !product) return <section className="shell detail-page"><StatePanel title={error || 'Produto não encontrado'}><Link href="/products" className="btn-secondary">Voltar ao catálogo</Link></StatePanel></section>;
  const available = product.amount === undefined || product.amount > 0;

  return <article className="shell detail-page">
    <nav className="breadcrumb" aria-label="Localização"><Link href="/">Início</Link><span>/</span><Link href="/products">Catálogo</Link><span>/</span><Link href={`/products?category=${product.category}`}>{categoryLabel(product.category)}</Link></nav>
    <div className="detail-grid">
      <div className="detail-image"><ProductImage src={product.image} name={product.name} priority /></div>
      <section className="detail-summary panel">
        <p className="eyebrow">{categoryLabel(product.category)}</p>
        <h1 className="product-name">{product.name}</h1>
        {(product.owner?.username || product.sellerName) && <p className="muted">Vendido por {product.owner?.username || product.sellerName}</p>}
        <p className="detail-rating"><span aria-hidden="true">★</span> {averageRating?.total ? `${averageRating.average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} · ${averageRating.total} avaliações` : 'Sem avaliações'}</p>
        <div className="product-price">{product.originalPrice && product.originalPrice > product.price ? <del>{money(product.originalPrice)}</del> : null}<strong>{money(product.price)}</strong></div>
        <p className={available ? 'stock in-stock' : 'stock'}>{available ? (product.amount !== undefined ? `${product.amount} em estoque` : 'Disponível') : 'Produto esgotado'}</p>
        <button className="btn-primary" type="button" disabled={!available || !onAddToCart} onClick={onAddToCart}><Icon name="bag" />Adicionar ao carrinho</button>
      </section>
    </div>
    <section className="panel detail-description"><h2>Descrição do produto</h2><p className="product-description">{product.description}</p></section>
    <section className="panel detail-description reviews">
      <h2>Avaliações e comentários</h2>
      {loginHref ? <p><Link className="link" href={loginHref}>Entre na sua conta</Link> para avaliar ou comentar.</p> : <div className="review-forms">
        <form className="stacked-form" onSubmit={e => { e.preventDefault(); onSubmitRating(); }}>
          <label>Avalie o produto<select value={rating} onChange={event => onRatingChange(Number(event.target.value))}>
            {[1, 2, 3, 4, 5].map(note => <option key={note} value={note}>{note} {note === 1 ? 'estrela' : 'estrelas'}</option>)}
          </select></label>
          <button className="btn-secondary" disabled={ratingSubmission.loading}>Enviar avaliação</button>
          {ratingSubmission.error && <p role="alert" className="alert error">{ratingSubmission.error}</p>}
          {ratingSubmission.success && <p role="status" className="alert success">{ratingSubmission.success}</p>}
        </form>
        <form className="stacked-form" onSubmit={e => { e.preventDefault(); onSubmitComment(); }}>
          <label>Escreva um comentário<textarea rows={4} value={comment} maxLength={500} required onChange={event => onCommentChange(event.target.value)} /></label>
          <button className="btn-secondary" disabled={commentSubmission.loading}>Publicar comentário</button>
          {commentSubmission.error && <p role="alert" className="alert error">{commentSubmission.error}</p>}
          {commentSubmission.success && <p role="status" className="alert success">{commentSubmission.success}</p>}
        </form>
      </div>}
      {product.comments.length === 0 && <p className="muted">Ainda não há comentários.</p>}
      {product.comments.map(item => <div className="review" key={item.id}><strong>{item.author}</strong><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString('pt-BR')}</time><p>{item.content}</p></div>)}
    </section>
  </article>;
}
