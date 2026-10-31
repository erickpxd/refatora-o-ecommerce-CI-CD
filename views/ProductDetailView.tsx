import { AverageRatingResponse, ProductDetail, PLACEHOLDER_IMAGE } from '@/services/productService';
import { SubmissionState } from '@/viewModels/productDetailViewModel';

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
}

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

export default function ProductDetailView({
  product,
  loading,
  error,
  averageRating,
  comment,
  rating,
  commentSubmission,
  ratingSubmission,
  onCommentChange,
  onRatingChange,
  onSubmitComment,
  onSubmitRating,
  onAddToCart,
}: ProductDetailViewProps) {
  const imageSrc = product?.image || PLACEHOLDER_IMAGE;
  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-10 w-2/3 rounded-lg bg-slate-200" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-96 rounded-3xl bg-slate-200" />
            <div className="space-y-4">
              <div className="h-7 rounded bg-slate-200" />
              <div className="h-7 rounded bg-slate-200" />
              <div className="h-52 rounded bg-slate-200" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-12 text-center">
        <div className="rounded-2xl bg-white p-8 shadow-soft">
          <p className="text-lg font-medium text-red-600">
            {error || 'Produto não encontrado'}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Verifique se o produto existe ou tente atualizar a página.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex items-center gap-3 text-sm text-slate-500">
        <span className="text-slate-400">Home</span>
        <span className="text-slate-300">/</span>
        <span className="text-slate-400">Produtos</span>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-700">{product.name}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl bg-white p-8 shadow-soft">
          <div className="relative mb-6 h-96 w-full overflow-hidden rounded-2xl bg-slate-50">
            <img
              src={imageSrc}
              alt={product.name}
              loading="lazy"
              className="object-contain w-full h-full"
              onError={(event) => {
                const target = event.target as HTMLImageElement;
                target.src = PLACEHOLDER_IMAGE;
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-brand-secondary">
                {product.category}
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">
                {product.name}
              </h1>
            </div>
            <div className="ml-auto text-right">
              <p className="text-sm text-slate-500">Preço</p>
              <p className="text-2xl font-bold text-brand-primary">
                {formatCurrency(Number(product.price))}
              </p>
            </div>
          </div>

          <p className="mt-6 text-base text-slate-600">
            {product.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
            <div>
              <p className="text-xs uppercase text-slate-500">Estoque</p>
              <p className="text-lg font-semibold text-slate-900">
                {product.amount ?? 0} unidades
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-500">Avaliações</p>
              <p className="text-lg font-semibold text-slate-900">
                {averageRating?.average ?? product.avaliation ?? 0} ·{' '}
                <span className="text-sm text-slate-500">
                  {averageRating?.total ?? product.comments.length} comentários
                </span>
              </p>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <button
                onClick={onAddToCart}
                disabled={product.amount !== undefined && product.amount <= 0}
                className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-60"
              >
                <i className="fas fa-cart-plus" />
                {product.amount !== undefined && product.amount <= 0 ? 'Sem estoque' : 'Colocar no carrinho'}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-900">Avalie este produto</h2>
            <p className="mt-1 text-sm text-slate-500">
              Compartilhe sua experiência para ajudar outros compradores.
            </p>

            <label className="mt-4 block text-sm font-medium text-slate-600">
              Nota (0 a 5)
            </label>
            <input
              type="number"
              min={0}
              max={5}
              step={0.5}
              value={rating}
              onChange={(event) => onRatingChange(Number(event.target.value))}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-700 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
            />

            {ratingSubmission.error && (
              <p className="mt-2 text-sm text-red-500">
                {ratingSubmission.error}
              </p>
            )}

            {ratingSubmission.success && (
              <p className="mt-2 text-sm text-emerald-600">
                {ratingSubmission.success}
              </p>
            )}

            <button
              onClick={onSubmitRating}
              disabled={ratingSubmission.loading}
              className="mt-4 w-full rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {ratingSubmission.loading ? 'Enviando...' : 'Enviar avaliação'}
            </button>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-900">
              Escreva um comentário
            </h2>
            <textarea
              value={comment}
              onChange={(event) => onCommentChange(event.target.value)}
              rows={4}
              className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
              placeholder="Conte para a comunidade o que achou deste produto"
            />

            {commentSubmission.error && (
              <p className="mt-2 text-sm text-red-500">
                {commentSubmission.error}
              </p>
            )}

            {commentSubmission.success && (
              <p className="mt-2 text-sm text-emerald-600">
                {commentSubmission.success}
              </p>
            )}

            <button
              onClick={onSubmitComment}
              disabled={commentSubmission.loading}
              className="mt-4 w-full rounded-full bg-brand-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              {commentSubmission.loading ? 'Publicando...' : 'Publicar comentário'}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10 rounded-3xl bg-white p-8 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Comentários</h3>
            <p className="text-sm text-slate-500">
              {product.comments.length} comentários reais da comunidade
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          {product.comments.length === 0 && (
            <p className="text-sm text-slate-500">
              Ainda não há comentários. Seja o primeiro a compartilhar sua opinião!
            </p>
          )}
          {product.comments.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-100 p-5 transition hover:border-brand-primary/30 hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-primary/10 text-sm font-semibold text-brand-secondary">
                    {item.author.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.author}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-700">{item.content}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
