import { ProductImage } from '@/components/market';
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
  title, ctaLabel, isEditMode, loading, error, successMessage, formData, onFieldChange, onSubmit, onImageUpload,
}: ProductFormViewProps) {
  return <section className="shell form-page">
    <div className="panel">
      <p className="eyebrow">{isEditMode ? 'Editar anúncio' : 'Novo anúncio'}</p>
      <h1>{title}</h1>
      <form className="stacked-form listing-form" onSubmit={event => { event.preventDefault(); onSubmit(); }}>
        <label>Nome do produto<input required value={formData.name} onChange={event => onFieldChange('name', event.target.value)} /></label>
        <label>Descrição<textarea rows={5} required value={formData.description} onChange={event => onFieldChange('description', event.target.value)} /></label>
        <div className="listing-fields">
          <label>Preço (R$)<input type="number" min=".01" step=".01" required value={formData.price || ''} onChange={event => onFieldChange('price', Number(event.target.value))} /></label>
          <label>Quantidade em estoque<input type="number" min="0" required value={formData.amount} onChange={event => onFieldChange('amount', Number(event.target.value))} /></label>
          <label>Categoria<select value={formData.category} onChange={event => onFieldChange('category', event.target.value)}>{FORM_CATEGORIES.map(category => <option key={category.value} value={category.value}>{category.label}</option>)}</select></label>
        </div>
        <div className="image-input">
          <div className="listing-preview"><ProductImage src={formData.imageUrl} name="Prévia do produto" /></div>
          <div className="stacked-form">
            <label>Endereço da imagem<input value={formData.imageUrl.startsWith('data:') ? '' : formData.imageUrl} inputMode="url" onChange={event => onFieldChange('imageUrl', event.target.value)} placeholder="https://…" /></label>
            <label>Ou envie uma foto de até 8 MB<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) onImageUpload(file); }} /></label>
          </div>
        </div>
        {error && <div className="alert error" role="alert">{error}</div>}
        {successMessage && <div className="alert success" role="status">{successMessage}</div>}
        <button className="btn-primary" disabled={loading}>{loading ? 'Salvando…' : ctaLabel}</button>
      </form>
    </div>
  </section>;
}
