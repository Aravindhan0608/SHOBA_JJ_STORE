import { Plus, Trash2 } from 'lucide-react';

let variantRowSeq = 0;

export function createVariantRow(initial = {}) {
  variantRowSeq += 1;
  const generatedId =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? `var-${globalThis.crypto.randomUUID()}`
      : `var-${variantRowSeq}`;

  return {
    id: initial.id || generatedId,
    weight: initial.weight ?? '',
    price: initial.price !== undefined && initial.price !== null ? String(initial.price) : '',
    stock: initial.stock !== undefined && initial.stock !== null ? String(initial.stock) : '',
  };
}

export function parseStrictNumber(rawValue) {
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? rawValue : Number.NaN;
  }
  if (rawValue === null || rawValue === undefined) {
    return Number.NaN;
  }
  const trimmed = String(rawValue).trim();
  if (!trimmed) {
    return Number.NaN;
  }
  return Number(trimmed);
}

export function validateVariants(variants) {
  if (!Array.isArray(variants) || variants.length === 0) {
    return {
      variantsSummary: 'At least one weight variant is required.',
      variantErrors: [],
    };
  }

  const variantErrors = variants.map(() => ({}));
  const weightCounts = new Map();

  variants.forEach((variant) => {
    const normalized = String(variant?.weight ?? '').trim().toLowerCase();
    if (normalized) {
      weightCounts.set(normalized, (weightCounts.get(normalized) || 0) + 1);
    }
  });

  variants.forEach((variant, idx) => {
    const weight = String(variant?.weight ?? '').trim();
    const normalizedWeight = weight.toLowerCase();

    if (!weight) {
      variantErrors[idx].weight = 'Weight is required.';
    } else if (weight.length > 30) {
      variantErrors[idx].weight = 'Weight must be 30 characters or fewer.';
    } else if (weightCounts.get(normalizedWeight) > 1) {
      variantErrors[idx].weight = 'Duplicate weight is not allowed.';
    }

    const rawPrice = variant?.price === null || variant?.price === undefined ? '' : String(variant.price).trim();
    if (!rawPrice) {
      variantErrors[idx].price = 'Price is required.';
    } else {
      const priceNum = parseStrictNumber(rawPrice);
      if (!Number.isFinite(priceNum)) {
        variantErrors[idx].price = 'Price must be a valid finite number.';
      } else if (priceNum <= 0) {
        variantErrors[idx].price = 'Price must be greater than 0.';
      }
    }

    const rawStock = variant?.stock === null || variant?.stock === undefined ? '' : String(variant.stock).trim();
    if (!rawStock) {
      variantErrors[idx].stock = 'Stock is required.';
    } else {
      const stockNum = parseStrictNumber(rawStock);
      if (!Number.isFinite(stockNum) || !Number.isInteger(stockNum)) {
        variantErrors[idx].stock = 'Stock must be a whole integer.';
      } else if (stockNum < 0) {
        variantErrors[idx].stock = 'Stock cannot be negative.';
      }
    }
  });

  const hasAnyRowError = variantErrors.some((entry) => Object.keys(entry).length > 0);
  return {
    variantsSummary: '',
    variantErrors: hasAnyRowError ? variantErrors : [],
  };
}

export function buildVariantsPayload(variants) {
  if (!Array.isArray(variants)) return [];
  return variants.map((variant) => ({
    weight: String(variant?.weight ?? '').trim(),
    price: parseStrictNumber(variant?.price),
    stock: parseStrictNumber(variant?.stock),
  }));
}

const inputClass = (hasError) =>
  `mt-1.5 w-full min-h-[46px] rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#181613] placeholder:text-[#8A8378] transition-colors focus:outline-none sm:text-sm ${
    hasError ? 'border-red-500 focus:border-red-500' : 'border-[#DDD5C4] focus:border-[#C9A244]'
  }`;

export default function VariantFields({
  variants = [],
  errors = [],
  summaryError = '',
  touched = {},
  submittedOnce = false,
  disabled = false,
  onAddVariant,
  onRemoveVariant,
  onChangeVariant,
  onBlurVariant,
}) {
  const canRemove = !disabled && variants.length > 1;

  return (
    <section
      aria-labelledby="product-variants-heading"
      className="space-y-4 rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] p-5 shadow-[0_2px_12px_rgba(24,22,19,0.04)] sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="product-variants-heading" className="font-display text-xl font-semibold !text-[#181613]">
            Weight Variants
          </h2>
          <p className="mt-1 text-xs text-[#5B564E]">
            Add at least one pack weight (e.g. 250g, 500g) with price in INR and stock count.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddVariant}
          disabled={disabled}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C9A244]/85 bg-white px-4 py-1.5 text-xs font-semibold text-[#85641A] transition-colors hover:border-[#C9A244] hover:bg-[#C9A244] hover:text-[#141311] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={14} />
          <span>Add Variant</span>
        </button>
      </div>

      {submittedOnce && summaryError && (
        <p role="alert" className="text-xs text-red-600">
          {summaryError}
        </p>
      )}

      <div className="space-y-3">
        {variants.map((variant, idx) => {
          const rowKey = variant.id || `fallback-${idx}`;
          const rowErrors = errors[idx] || {};
          const showWeightErr = submittedOnce || touched[`variant-${rowKey}-weight`] || touched[`variant-${idx}`];
          const showPriceErr = submittedOnce || touched[`variant-${rowKey}-price`] || touched[`variant-${idx}`];
          const showStockErr = submittedOnce || touched[`variant-${rowKey}-stock`] || touched[`variant-${idx}`];

          const weightErr = showWeightErr ? rowErrors.weight : undefined;
          const priceErr = showPriceErr ? rowErrors.price : undefined;
          const stockErr = showStockErr ? rowErrors.stock : undefined;

          const weightInputId = `variant-weight-${rowKey}`;
          const priceInputId = `variant-price-${rowKey}`;
          const stockInputId = `variant-stock-${rowKey}`;

          const weightErrorId = `${weightInputId}-error`;
          const priceErrorId = `${priceInputId}-error`;
          const stockErrorId = `${stockInputId}-error`;

          const removeTargetLabel = variant.weight?.trim()
            ? `Remove ${variant.weight.trim()} variant`
            : `Remove variant ${idx + 1}`;

          return (
            <div
              key={rowKey}
              role="group"
              aria-label={`Variant ${idx + 1}`}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#EAE4D7] bg-white p-4 sm:grid-cols-12 sm:items-start"
            >
              <div className="sm:col-span-4">
                <label htmlFor={weightInputId} className="text-xs font-medium text-[#5B564E]">
                  Weight <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
                </label>
                <input
                  id={weightInputId}
                  name={`variant-weight-${idx}`}
                  type="text"
                  required
                  disabled={disabled}
                  placeholder="e.g. 250g"
                  maxLength={30}
                  value={variant.weight}
                  onChange={(e) => onChangeVariant?.(rowKey, 'weight', e.target.value)}
                  onBlur={() => onBlurVariant?.(rowKey, 'weight')}
                  aria-invalid={Boolean(weightErr)}
                  aria-describedby={weightErr ? weightErrorId : undefined}
                  className={inputClass(Boolean(weightErr))}
                />
                {weightErr && (
                  <p id={weightErrorId} role="alert" className="mt-1 text-xs text-red-600">
                    {weightErr}
                  </p>
                )}
              </div>

              <div className="sm:col-span-3">
                <label htmlFor={priceInputId} className="text-xs font-medium text-[#5B564E]">
                  Price (₹) <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
                </label>
                <input
                  id={priceInputId}
                  name={`variant-price-${idx}`}
                  type="number"
                  inputMode="decimal"
                  required
                  disabled={disabled}
                  step="any"
                  min="0"
                  placeholder="e.g. 280"
                  value={variant.price}
                  onChange={(e) => onChangeVariant?.(rowKey, 'price', e.target.value)}
                  onBlur={() => onBlurVariant?.(rowKey, 'price')}
                  aria-invalid={Boolean(priceErr)}
                  aria-describedby={priceErr ? priceErrorId : undefined}
                  className={`${inputClass(Boolean(priceErr))} tabular-nums`}
                />
                {priceErr && (
                  <p id={priceErrorId} role="alert" className="mt-1 text-xs text-red-600">
                    {priceErr}
                  </p>
                )}
              </div>

              <div className="sm:col-span-3">
                <label htmlFor={stockInputId} className="text-xs font-medium text-[#5B564E]">
                  Stock <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
                </label>
                <input
                  id={stockInputId}
                  name={`variant-stock-${idx}`}
                  type="number"
                  inputMode="numeric"
                  required
                  disabled={disabled}
                  step="1"
                  min="0"
                  placeholder="e.g. 20"
                  value={variant.stock}
                  onChange={(e) => onChangeVariant?.(rowKey, 'stock', e.target.value)}
                  onBlur={() => onBlurVariant?.(rowKey, 'stock')}
                  aria-invalid={Boolean(stockErr)}
                  aria-describedby={stockErr ? stockErrorId : undefined}
                  className={`${inputClass(Boolean(stockErr))} tabular-nums`}
                />
                {stockErr && (
                  <p id={stockErrorId} role="alert" className="mt-1 text-xs text-red-600">
                    {stockErr}
                  </p>
                )}
              </div>

              <div className="flex items-start justify-end sm:col-span-2 sm:pt-0 sm:mt-[22px]">
                <button
                  type="button"
                  onClick={() => onRemoveVariant?.(rowKey)}
                  disabled={!canRemove}
                  aria-label={removeTargetLabel}
                  title={
                    variants.length <= 1
                      ? 'At least one weight variant is required.'
                      : removeTargetLabel
                  }
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#DDD5C4] bg-white px-3 py-2 text-xs font-medium text-[#5B564E] transition-colors hover:border-red-400 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={14} />
                  <span className="sm:hidden">Remove</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
