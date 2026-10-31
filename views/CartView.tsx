import { CartItem } from '@/viewModels/cartViewModel';

interface CartViewProps {
  items: CartItem[];
  totals: {
    subtotal: number;
    shipping: number;
    total: number;
  };
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  checkoutLoading?: boolean;
  checkoutError?: string | null;
  checkoutSuccess?: boolean;
  onCloseSuccess?: () => void;
}

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

export default function CartView({
  items,
  totals,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
  checkoutLoading = false,
  checkoutError,
  checkoutSuccess = false,
  onCloseSuccess,
}: CartViewProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Seu carrinho</h1>
          <p className="mt-2 text-sm text-slate-500">
            Revise os produtos antes de finalizar a compra
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={onClearCart}
            className="text-sm font-medium text-red-500 transition hover:text-red-700"
          >
            Esvaziar carrinho
          </button>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {items.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-200 p-10 text-center">
              <p className="text-lg font-semibold text-slate-600">
                Seu carrinho está vazio
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Adicione produtos na página principal ou em detalhes do produto.
              </p>
            </div>
          )}

          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-soft sm:flex-row sm:items-center"
            >
              <div className="flex-1">
                <p className="text-base font-semibold text-slate-900">
                  {item.name}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {formatCurrency(item.price)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs uppercase text-slate-500">
                  Quantidade
                </label>
                <div className="flex items-center rounded-full border border-slate-200">
                  <button
                    className="px-3 py-2 text-slate-500 hover:text-brand-primary"
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(event) =>
                      onUpdateQuantity(item.id, Number(event.target.value))
                    }
                    className="w-16 border-x border-slate-200 px-2 py-1 text-center text-sm focus:outline-none"
                  />
                  <button
                    className="px-3 py-2 text-slate-500 hover:text-brand-primary"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
                <button
                  onClick={() => onRemoveItem(item.id)}
                  className="mt-1 text-xs font-medium text-red-400 hover:text-red-600"
                >
                  Remover
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-900">
              Resumo do pedido
            </h2>
            <dl className="mt-6 space-y-4 text-sm text-slate-600">
              <div className="flex items-center justify-between">
                <dt>Subtotal</dt>
                <dd className="font-medium text-slate-900">
                  {formatCurrency(totals.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>Frete</dt>
                <dd className="font-medium text-slate-900">
                  {totals.shipping === 0
                    ? 'Grátis'
                    : formatCurrency(totals.shipping)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-4 text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="text-2xl font-bold text-brand-primary">
                  {formatCurrency(totals.total)}
                </dd>
              </div>
            </dl>

            <button
              className="mt-6 w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-secondary disabled:opacity-50"
              disabled={items.length === 0 || checkoutLoading}
              onClick={onCheckout}
            >
              {checkoutLoading ? 'Processando...' : 'Finalizar compra'}
            </button>
            <p className="mt-2 text-center text-xs text-slate-500">
              Pagamentos seguros e protegidos por criptografia.
            </p>
            {checkoutError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">
                {checkoutError}
              </div>
            )}
          </div>
        </div>
      </div>

      {checkoutSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="rounded-2xl bg-white p-6 shadow-soft max-w-sm w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Compra realizada</h3>
              <button onClick={onCloseSuccess} className="text-slate-500 hover:text-slate-700">✕</button>
            </div>
            <p className="text-sm text-slate-600">
              Suas informações de envio foram enviadas para o e-mail cadastrado. Acompanhe o status na área de compras.
            </p>
            <button onClick={onCloseSuccess} className="mt-4 w-full btn-primary">
              Fechar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
