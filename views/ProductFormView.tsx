import { FORM_CATEGORIES } from '@/viewModels/productFormViewModel';

interface ProductFormViewProps {
  title: string;
  ctaLabel: string;
  isEditMode: boolean;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  formData: {
    name: string;
    description: string;
    price: number;
    amount: number;
    category: string;
    imageUrl: string;
  };
  onSubmit: () => void;
  onFieldChange: (
    field: 'name' | 'description' | 'price' | 'amount' | 'category' | 'imageUrl',
    value: string | number,
  ) => void;
  onImageUpload: (file: File) => void;
}

export default function ProductFormView({
  title,
  ctaLabel,
  isEditMode,
  loading,
  error,
  successMessage,
  formData,
  onFieldChange,
  onSubmit,
  onImageUpload,
}: ProductFormViewProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-white p-8 shadow-soft">
        <div className="flex flex-col gap-2">
          <p className="text-sm uppercase tracking-wide text-brand-secondary">
            {isEditMode ? 'Editar anúncio' : 'Anunciar produto'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500">
            Preencha os campos abaixo para publicar seu produto no marketplace.
          </p>
        </div>

        <div className="mt-8 grid gap-6">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Nome do produto
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(event) => onFieldChange('name', event.target.value)}
              placeholder="Ex: iPhone 16 Pro Max 256GB"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Descrição
            </label>
            <textarea
              value={formData.description}
              onChange={(event) => onFieldChange('description', event.target.value)}
              rows={5}
              placeholder="Fale sobre as principais características, estado de conservação e diferenciais do produto."
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              URL da imagem
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(event) => onFieldChange('imageUrl', event.target.value)}
              placeholder="https://meus-arquivos.com/produto.jpg"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
            />
            <p className="mt-1 text-xs text-slate-500">
              Cole um link público ou envie uma imagem do seu computador.
            </p>
            <div className="mt-3 flex items-center gap-4">
              <div className="h-24 w-24 overflow-hidden rounded-xl border border-dashed border-slate-200 bg-slate-50">
                {formData.imageUrl ? (
                  <img
                    src={formData.imageUrl}
                    alt="Pré-visualização do produto"
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      const target = event.target as HTMLImageElement;
                      target.src = 'https://placehold.co/200x200/0a0a0a/f4f4f4?text=Sem+Imagem';
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                    Sem imagem
                  </div>
                )}
              </div>
              <label className="btn-filter-secondary" style={{ minWidth: '180px', textAlign: 'center' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      onImageUpload(file);
                    }
                  }}
                  className="hidden"
                />
                Enviar arquivo
              </label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Preço (R$)
              </label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={formData.price}
                onChange={(event) => {
                  const raw = event.target.value.replace(',', '.');
                  const parsed = Number.isNaN(Number(raw)) ? 0 : Number(raw);
                  onFieldChange('price', parsed);
                }}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Quantidade em estoque
              </label>
              <input
                type="number"
                min={1}
                value={formData.amount}
                onChange={(event) => {
                  const raw = event.target.value;
                  const parsed = Number.isNaN(Number(raw)) ? 1 : Number(raw);
                  onFieldChange('amount', parsed);
                }}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Categoria
              </label>
              <select
                value={formData.category}
                onChange={(event) => onFieldChange('category', event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30"
              >
                {FORM_CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
            {successMessage}
          </div>
        )}

        <button
          onClick={onSubmit}
          disabled={loading}
          className="mt-8 w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Enviando...' : ctaLabel}
        </button>
      </div>
    </section>
  );
}
