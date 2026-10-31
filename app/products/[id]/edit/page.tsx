'use client'

import ProductFormView from '@/views/ProductFormView';
import { useProductFormViewModel } from '@/viewModels/productFormViewModel';
import { useAuth } from '@/context/AuthContext';
import { CreateProductPayload } from '@/services/productService';
import Link from 'next/link';

interface EditProductPageProps {
  params: {
    id: string;
  };
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const { token } = useAuth();
  const { formData, loading, error, successMessage, isEditMode, updateField, handleImageUpload, submit } =
    useProductFormViewModel(params.id);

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
        title="Atualize as informações do produto"
        ctaLabel="Salvar alterações"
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
