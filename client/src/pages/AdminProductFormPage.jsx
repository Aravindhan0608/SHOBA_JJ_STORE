import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProductForm from '../components/admin/ProductForm';
import { createAdminProduct } from '../services/adminProductService';

export default function AdminProductFormPage() {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [slugConflictError, setSlugConflictError] = useState('');
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    if (submitting) return;
    setSubmitting(true);
    setServerError('');
    setSlugConflictError('');

    try {
      const result = await createAdminProduct(payload);
      const createdName = result?.product?.name || payload.name;
      navigate('/admin/products', {
        replace: true,
        state: { notice: `Product "${createdName}" created successfully.` },
      });
    } catch (err) {
      const status = err.response?.status;
      const message = err.response
        ? err.response.data?.message || 'Could not create product. Please check the form and try again.'
        : 'Unable to reach the server to create the product. Please try again.';

      setServerError(message);
      if (status === 409) {
        setSlugConflictError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/admin/products"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#5B564E] transition-colors hover:text-[#8C6A1D]"
        >
          <ArrowLeft size={16} />
          <span>Back to Products</span>
        </Link>
        <p className="eyebrow mt-4 !text-[#8C6A1D]">Catalog</p>
        <h1 className="mt-1.5 font-display text-3xl font-semibold !text-[#181613] sm:text-4xl">Add New Product</h1>
        <p className="mt-1.5 text-sm text-[#5B564E]">
          Create a new store product with weight variants, pricing, and stock counts.
        </p>
      </div>

      <ProductForm
        onSubmit={handleCreate}
        submitting={submitting}
        serverError={serverError}
        slugConflictError={slugConflictError}
        onClearServerError={() => {
          if (serverError) setServerError('');
          if (slugConflictError) setSlugConflictError('');
        }}
      />
    </div>
  );
}
