import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, PackageX, RefreshCw, TriangleAlert } from 'lucide-react';
import ProductForm from '../components/admin/ProductForm';
import { getAdminProduct, updateAdminProduct } from '../services/adminProductService';

export default function AdminProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [slugConflictError, setSlugConflictError] = useState('');

  const abortRef = useRef(null);

  const loadProduct = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setNotFound(false);
    setLoadError('');

    try {
      const data = await getAdminProduct(id, controller.signal);
      if (data?.success && data?.product) {
        setProduct(data.product);
      } else {
        setLoadError('Unexpected response while loading product details.');
      }
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      const status = err.response?.status;
      if (status === 404 || status === 400) {
        setNotFound(true);
      } else {
        const message = err.response
          ? err.response.data?.message || 'Could not load product details.'
          : 'Unable to reach the server to load product details.';
        setLoadError(message);
      }
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
    return () => abortRef.current?.abort();
  }, [loadProduct]);

  const handleUpdate = async (payload) => {
    if (submitting) return;
    setSubmitting(true);
    setServerError('');
    setSlugConflictError('');

    try {
      const targetId = product?._id || product?.id || id;
      const result = await updateAdminProduct(targetId, payload);
      const updatedName = result?.product?.name || payload.name;
      navigate('/admin/products', {
        replace: true,
        state: { notice: `Product "${updatedName}" updated successfully.` },
      });
    } catch (err) {
      const status = err.response?.status;
      const message = err.response
        ? err.response.data?.message || 'Could not update product. Please check the form and try again.'
        : 'Unable to reach the server to update the product. Please try again.';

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
        <h1 className="mt-1.5 font-display text-3xl font-semibold !text-[#181613] sm:text-4xl">Edit Product</h1>
        <p className="mt-1.5 text-sm text-[#5B564E]">
          Update product details, pricing, weight variants, stock levels, and image URLs.
        </p>
      </div>

      {loading && (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="flex flex-col items-center rounded-2xl border border-[#EAE4D7] bg-white p-10 text-center shadow-[0_2px_12px_rgba(24,22,19,0.04)]"
        >
          <Loader2 size={28} className="animate-spin text-[#C9A244]" />
          <p className="mt-4 text-sm font-medium text-[#5B564E]">Loading product details...</p>
        </div>
      )}

      {!loading && notFound && (
        <div
          role="status"
          className="flex flex-col items-center rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] p-10 text-center shadow-[0_2px_12px_rgba(24,22,19,0.04)]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2D6B8] bg-white text-[#8C6A1D]">
            <PackageX size={22} />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold !text-[#181613]">Product not found</h2>
          <p className="mt-2 max-w-md text-sm text-[#5B564E]">
            The requested product could not be found or the identifier is invalid.
          </p>
          <Link
            to="/admin/products"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C9A244]/85 bg-white px-6 py-2.5 text-sm font-semibold text-[#85641A] transition-colors hover:border-[#C9A244] hover:bg-[#C9A244] hover:text-[#141311]"
          >
            Back to Products
          </Link>
        </div>
      )}

      {!loading && !notFound && loadError && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 text-sm text-red-800">
            <TriangleAlert size={20} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold text-[#181613]">Failed to load product</p>
              <p className="mt-1 text-red-700">{loadError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadProduct}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#C9A244] px-6 py-2.5 text-sm font-semibold text-[#141311] transition-colors hover:bg-[#B89135]"
          >
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !notFound && !loadError && product && (
        <ProductForm
          initialProduct={product}
          onSubmit={handleUpdate}
          submitting={submitting}
          serverError={serverError}
          slugConflictError={slugConflictError}
          onClearServerError={() => {
            if (serverError) setServerError('');
            if (slugConflictError) setSlugConflictError('');
          }}
          submitLabel="Save Changes"
          submittingLabel="Saving Changes..."
        />
      )}
    </div>
  );
}
