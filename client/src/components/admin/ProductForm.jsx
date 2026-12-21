import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Save, TriangleAlert } from 'lucide-react';
import categories from '../../data/categories';
import ImageUrlFields, {
  MAX_PRODUCT_IMAGES,
  buildImagesPayload,
  createImageRow,
  isSafeHttpUrl,
  validateImageUrls,
} from './ImageUrlFields';
import VariantFields, {
  buildVariantsPayload,
  createVariantRow,
  validateVariants,
} from './VariantFields';

export { isSafeHttpUrl };

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_IMAGES = MAX_PRODUCT_IMAGES;

export function generateSlug(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function validateProductForm(values) {
  const errors = {};

  const name = values.name.trim();
  if (!name) errors.name = 'Product name is required.';
  else if (name.length < 2) errors.name = 'Product name must be at least 2 characters.';
  else if (name.length > 120) errors.name = 'Product name must be 120 characters or fewer.';

  const slug = values.slug.trim().toLowerCase();
  if (!slug) errors.slug = 'Product slug is required.';
  else if (!SLUG_RE.test(slug)) {
    errors.slug = 'Slug may contain only lowercase letters, numbers, and hyphens.';
  }

  const description = values.description.trim();
  if (!description) errors.description = 'Product description is required.';
  else if (description.length < 10) errors.description = 'Description must be at least 10 characters.';
  else if (description.length > 2000) errors.description = 'Description must be 2000 characters or fewer.';

  if (!categories.some((c) => c.slug === values.category)) {
    errors.category = 'Please choose one of the supported store categories.';
  }

  // Validate image URLs (ignore blank rows; reject invalid URLs or > 10 non-empty images)
  const { imagesSummary, imageErrors } = validateImageUrls(values.images, MAX_IMAGES);
  if (imagesSummary) {
    errors.imagesSummary = imagesSummary;
  }
  if (imageErrors.length > 0) {
    errors.images = imageErrors;
  }

  // Validate variants
  const { variantsSummary, variantErrors } = validateVariants(values.variants);
  if (variantsSummary) {
    errors.variantsSummary = variantsSummary;
  }
  if (variantErrors.length > 0) {
    errors.variants = variantErrors;
  }

  const rawRating = String(values.rating).trim();
  const ratingNum = rawRating === '' ? 0 : Number(rawRating);
  if (!Number.isFinite(ratingNum) || ratingNum < 0 || ratingNum > 5) {
    errors.rating = 'Rating must be between 0 and 5.';
  }

  const rawReviews = String(values.reviews).trim();
  const reviewsNum = rawReviews === '' ? 0 : Number(rawReviews);
  if (!Number.isInteger(reviewsNum) || reviewsNum < 0) {
    errors.reviews = 'Reviews count must be a whole number >= 0.';
  }

  return errors;
}

export function buildProductPayload(values) {
  return {
    name: values.name.trim(),
    slug: values.slug.trim().toLowerCase(),
    description: values.description.trim(),
    category: values.category,
    images: buildImagesPayload(values.images),
    variants: buildVariantsPayload(values.variants),
    featured: Boolean(values.featured),
    rating: String(values.rating).trim() === '' ? 0 : Number(values.rating),
    reviews: String(values.reviews).trim() === '' ? 0 : Number(values.reviews),
    isActive: Boolean(values.isActive),
  };
}

export const buildCreateProductPayload = buildProductPayload;

function createEmptyForm() {
  return {
    name: '',
    slug: '',
    description: '',
    category: '',
    images: [createImageRow()],
    variants: [createVariantRow()],
    featured: false,
    rating: '0',
    reviews: '0',
    isActive: true,
  };
}

export function mapProductToFormValues(product) {
  if (!product) return createEmptyForm();

  return {
    name: product.name ?? '',
    slug: product.slug ?? '',
    description: product.description ?? '',
    category: product.category ?? '',
    images:
      Array.isArray(product.images) && product.images.length > 0
        ? product.images.map((url) => createImageRow(url))
        : [createImageRow()],
    variants:
      Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants.map((v) =>
            createVariantRow({
              weight: v?.weight ?? '',
              price: v?.price,
              stock: v?.stock,
            })
          )
        : [createVariantRow()],
    featured: Boolean(product.featured),
    rating: product.rating !== undefined && product.rating !== null ? String(product.rating) : '0',
    reviews: product.reviews !== undefined && product.reviews !== null ? String(product.reviews) : '0',
    isActive: product.isActive !== undefined ? Boolean(product.isActive) : true,
  };
}

const fieldCls = (hasError) =>
  `mt-1.5 w-full min-h-[46px] rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#181613] placeholder:text-[#8A8378] transition-colors focus:outline-none sm:text-sm ${
    hasError ? 'border-red-500 focus:border-red-500' : 'border-[#DDD5C4] focus:border-[#C9A244]'
  }`;

export default function ProductForm({
  initialProduct = null,
  onSubmit,
  submitting = false,
  serverError = '',
  slugConflictError = '',
  onClearServerError,
  submitLabel = 'Create Product',
  submittingLabel = 'Creating Product...',
}) {
  const [values, setValues] = useState(() => mapProductToFormValues(initialProduct));
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(() => Boolean(initialProduct?.slug));

  useEffect(() => {
    if (!initialProduct) return;
    setValues(mapProductToFormValues(initialProduct));
    setSlugManuallyEdited(Boolean(initialProduct.slug));
    setTouched({});
    setSubmittedOnce(false);
  }, [initialProduct]);

  const nameRef = useRef(null);
  const slugRef = useRef(null);
  const descriptionRef = useRef(null);
  const categoryRef = useRef(null);

  const errors = validateProductForm(values);
  const showFieldError = (key) => (submittedOnce || touched[key] ? errors[key] : undefined);
  const effectiveSlugError = slugConflictError || showFieldError('slug');

  const handleNameChange = (e) => {
    const nextName = e.target.value;
    if (!slugManuallyEdited) onClearServerError?.();
    setValues((prev) => ({
      ...prev,
      name: nextName,
      slug: slugManuallyEdited ? prev.slug : generateSlug(nextName),
    }));
  };

  const handleSlugChange = (e) => {
    setSlugManuallyEdited(true);
    onClearServerError?.();
    setValues((prev) => ({ ...prev, slug: e.target.value }));
  };

  const handleImageChange = (rowId, nextUrl) => {
    setValues((prev) => ({
      ...prev,
      images: prev.images.map((entry, idx) => {
        const key = typeof entry === 'string' ? `fallback-${idx}` : entry?.id || `fallback-${idx}`;
        if (key !== rowId) return entry;
        return typeof entry === 'string' ? nextUrl : { ...entry, url: nextUrl };
      }),
    }));
  };

  const handleImageBlur = (rowId) => {
    setTouched((prev) => ({ ...prev, [`image-${rowId}`]: true }));
  };

  const addImageRow = () => {
    if (values.images.length >= MAX_IMAGES) return;
    setValues((prev) => ({ ...prev, images: [...prev.images, createImageRow()] }));
  };

  const removeImageRow = (rowId) => {
    setValues((prev) => {
      const next = prev.images.filter((entry, idx) => {
        const key = typeof entry === 'string' ? `fallback-${idx}` : entry?.id || `fallback-${idx}`;
        return key !== rowId;
      });
      return { ...prev, images: next.length > 0 ? next : [createImageRow()] };
    });
  };

  const handleVariantChange = (rowId, field, nextVal) => {
    setValues((prev) => ({
      ...prev,
      variants: prev.variants.map((v, idx) =>
        (v.id || `fallback-${idx}`) === rowId ? { ...v, [field]: nextVal } : v
      ),
    }));
  };

  const handleVariantBlur = (rowId, field) => {
    setTouched((prev) => ({ ...prev, [`variant-${rowId}-${field}`]: true }));
  };

  const addVariantRow = () => {
    setValues((prev) => ({
      ...prev,
      variants: [...prev.variants, createVariantRow()],
    }));
  };

  const removeVariantRow = (rowId) => {
    setValues((prev) => {
      if (prev.variants.length <= 1) return prev;
      return {
        ...prev,
        variants: prev.variants.filter((v, idx) => (v.id || `fallback-${idx}`) !== rowId),
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmittedOnce(true);
    const currentErrors = validateProductForm(values);
    if (Object.keys(currentErrors).length > 0) {
      if (currentErrors.name) nameRef.current?.focus();
      else if (currentErrors.slug) slugRef.current?.focus();
      else if (currentErrors.category) categoryRef.current?.focus();
      else if (currentErrors.description) descriptionRef.current?.focus();
      return;
    }

    await onSubmit(buildCreateProductPayload(values));
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {/* Basic Product Details */}
      <section className="space-y-5 rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] p-5 shadow-[0_2px_12px_rgba(24,22,19,0.04)] sm:p-7">
        <h2 className="font-display text-xl font-semibold !text-[#181613]">Basic Details</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="product-name" className="text-sm font-medium text-[#181613]">
              Product Name <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
            </label>
            <input
              ref={nameRef}
              id="product-name"
              name="name"
              type="text"
              required
              maxLength={120}
              placeholder="e.g. Premium California Almonds"
              value={values.name}
              onChange={handleNameChange}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              aria-invalid={Boolean(showFieldError('name'))}
              aria-describedby={showFieldError('name') ? 'product-name-error' : undefined}
              className={fieldCls(showFieldError('name'))}
            />
            {showFieldError('name') && (
              <p id="product-name-error" role="alert" className="mt-1.5 text-xs text-red-600">
                {showFieldError('name')}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="product-slug" className="text-sm font-medium text-[#181613]">
              Slug <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
            </label>
            <input
              ref={slugRef}
              id="product-slug"
              name="slug"
              type="text"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="e.g. premium-california-almonds"
              value={values.slug}
              onChange={handleSlugChange}
              onBlur={() => setTouched((t) => ({ ...t, slug: true }))}
              aria-invalid={Boolean(effectiveSlugError)}
              aria-describedby={effectiveSlugError ? 'product-slug-error' : 'product-slug-hint'}
              className={fieldCls(effectiveSlugError)}
            />
            <p id="product-slug-hint" className="mt-1 text-xs text-[#6B645A]">
              Lowercase letters, numbers, and hyphens only.
            </p>
            {effectiveSlugError && (
              <p id="product-slug-error" role="alert" className="mt-1 text-xs text-red-600">
                {effectiveSlugError}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <label htmlFor="product-category" className="text-sm font-medium text-[#181613]">
              Category <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
            </label>
            <select
              ref={categoryRef}
              id="product-category"
              name="category"
              required
              value={values.category}
              onChange={(e) => setValues((p) => ({ ...p, category: e.target.value }))}
              onBlur={() => setTouched((t) => ({ ...t, category: true }))}
              aria-invalid={Boolean(showFieldError('category'))}
              aria-describedby={showFieldError('category') ? 'product-category-error' : undefined}
              className={fieldCls(showFieldError('category'))}
            >
              <option value="" className="bg-white text-[#181613]">
                Select a category
              </option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug} className="bg-white text-[#181613]">
                  {c.name}
                </option>
              ))}
            </select>
            {showFieldError('category') && (
              <p id="product-category-error" role="alert" className="mt-1.5 text-xs text-red-600">
                {showFieldError('category')}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="product-rating" className="text-sm font-medium text-[#181613]">
              Rating (0–5)
            </label>
            <input
              id="product-rating"
              name="rating"
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={values.rating}
              onChange={(e) => setValues((p) => ({ ...p, rating: e.target.value }))}
              onBlur={() => setTouched((t) => ({ ...t, rating: true }))}
              aria-invalid={Boolean(showFieldError('rating'))}
              className={fieldCls(showFieldError('rating'))}
            />
            {showFieldError('rating') && (
              <p role="alert" className="mt-1.5 text-xs text-red-600">
                {showFieldError('rating')}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="product-reviews" className="text-sm font-medium text-[#181613]">
              Reviews Count
            </label>
            <input
              id="product-reviews"
              name="reviews"
              type="number"
              step="1"
              min="0"
              value={values.reviews}
              onChange={(e) => setValues((p) => ({ ...p, reviews: e.target.value }))}
              onBlur={() => setTouched((t) => ({ ...t, reviews: true }))}
              aria-invalid={Boolean(showFieldError('reviews'))}
              className={fieldCls(showFieldError('reviews'))}
            />
            {showFieldError('reviews') && (
              <p role="alert" className="mt-1.5 text-xs text-red-600">
                {showFieldError('reviews')}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="product-description" className="text-sm font-medium text-[#181613]">
            Description <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
          </label>
          <textarea
            ref={descriptionRef}
            id="product-description"
            name="description"
            rows={4}
            required
            maxLength={2000}
            placeholder="Describe grade, origin, taste, and packaging..."
            value={values.description}
            onChange={(e) => setValues((p) => ({ ...p, description: e.target.value }))}
            onBlur={() => setTouched((t) => ({ ...t, description: true }))}
            aria-invalid={Boolean(showFieldError('description'))}
            aria-describedby={showFieldError('description') ? 'product-description-error' : undefined}
            className={`${fieldCls(showFieldError('description'))} resize-y`}
          />
          <div className="mt-1 flex items-center justify-between gap-2">
            {showFieldError('description') ? (
              <p id="product-description-error" role="alert" className="text-xs text-red-600">
                {showFieldError('description')}
              </p>
            ) : (
              <span className="text-xs text-[#6B645A]">Minimum 10 characters.</span>
            )}
            <span className="text-xs text-[#6B645A]">{values.description.trim().length}/2000</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 py-2 text-sm text-[#181613]">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(e) => setValues((p) => ({ ...p, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-[#DDD5C4] bg-white accent-[#C9A244]"
            />
            <span>Active (visible in storefront)</span>
          </label>

          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 py-2 text-sm text-[#181613]">
            <input
              type="checkbox"
              checked={values.featured}
              onChange={(e) => setValues((p) => ({ ...p, featured: e.target.checked }))}
              className="h-4 w-4 rounded border-[#DDD5C4] bg-white accent-[#C9A244]"
            />
            <span>Featured product</span>
          </label>
        </div>
      </section>

      {/* Weight Variants & Stock */}
      <VariantFields
        variants={values.variants}
        errors={errors.variants}
        summaryError={errors.variantsSummary}
        touched={touched}
        submittedOnce={submittedOnce}
        disabled={submitting}
        onAddVariant={addVariantRow}
        onRemoveVariant={removeVariantRow}
        onChangeVariant={handleVariantChange}
        onBlurVariant={handleVariantBlur}
      />

      {/* Product Image URLs */}
      <ImageUrlFields
        images={values.images}
        errors={errors.images}
        summaryError={errors.imagesSummary}
        touched={touched}
        submittedOnce={submittedOnce}
        disabled={submitting}
        productName={values.name}
        maxImages={MAX_IMAGES}
        onAddImage={addImageRow}
        onRemoveImage={removeImageRow}
        onChangeImage={handleImageChange}
        onBlurImage={handleImageBlur}
      />

      {serverError && (
        <div
          role="alert"
          className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
        >
          <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-600" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-end">
        <Link
          to="/admin/products"
          className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#DDD5C4] bg-white px-6 py-3 text-sm font-semibold text-[#5B564E] transition-colors hover:border-[#C9A244] hover:text-[#181613]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#C9A244] px-8 py-3 text-sm font-semibold tracking-wide text-[#141311] transition-colors hover:bg-[#B89135] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>{submittingLabel}</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
