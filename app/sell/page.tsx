'use client'

import ProductFormView from '@/views/ProductFormView';
import { useProductFormViewModel } from '@/viewModels/productFormViewModel';
import { CreateProductPayload } from '@/services/productService';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function SellProductPage() {
  const { token } = useAuth();
  const { formData, loading, error, successMessage, isEditMode, updateField, handleImageUpload, submit } =
    useProductFormViewModel();

  type EditableFields = Extract<
    keyof CreateProductPayload,
    'name' | 'description' | 'price' | 'amount' | 'category' | 'imageUrl'
  >;

  const handleFieldChange = (
    field: EditableFields,
    value: string | number,
  ) => {
    updateField(field, value as CreateProductPayload[EditableFields]);
  };

  return (
    <>
      <div className="page-container" style={{ paddingTop: '16px' }}>
        <Link href="/" className="btn-secondary" style={{ display: 'inline-flex', marginBottom: '12px' }}>
          ← Voltar para home
        </Link>
      </div>
      <ProductFormView
        title="Preencha os dados do produto"
        ctaLabel="Publicar produto"
        isEditMode={isEditMode}
        loading={loading}
        error={error}
        successMessage={successMessage}
        formData={{
          name: formData.name,
          description: formData.description,
          price: formData.price,
          amount: formData.amount,
          category: formData.category,
          imageUrl: formData.imageUrl,
        }}
        onFieldChange={handleFieldChange}
        onImageUpload={handleImageUpload}
        onSubmit={() => submit(token ?? undefined)}
      />
    </>
  );
}
