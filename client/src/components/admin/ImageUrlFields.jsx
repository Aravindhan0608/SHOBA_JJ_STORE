import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, ImageOff, Plus, Trash2 } from 'lucide-react';

export const MAX_PRODUCT_IMAGES = 10;

let imageRowSeq = 0;

export function createImageRow(initialUrl = '') {
  imageRowSeq += 1;
  const generatedId =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? `img-${globalThis.crypto.randomUUID()}`
      : `img-${imageRowSeq}`;

  return {
    id: generatedId,
    url: typeof initialUrl === 'string' ? initialUrl : '',
  };
}

export function extractImageUrl(entry) {
  if (typeof entry === 'string') return entry;
  return typeof entry?.url === 'string' ? entry.url : '';
}

export function isSafeHttpUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getImageUrlError(rawUrl) {
  const trimmed = extractImageUrl(rawUrl).trim();
  if (!trimmed) return '';

  if (/\s/.test(trimmed)) {
    return 'Image URL cannot contain spaces.';
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'Unsupported URL protocol. Use http:// or https:// only.';
    }
    return '';
  } catch {
    return 'Enter a valid http:// or https:// image URL.';
  }
}

export function validateImageUrls(images, maxImages = MAX_PRODUCT_IMAGES) {
  const list = Array.isArray(images) ? images : [];
  const imageErrors = [];
  let nonEmptyCount = 0;

  list.forEach((entry, idx) => {
    const trimmed = extractImageUrl(entry).trim();
    if (!trimmed) return;
    nonEmptyCount += 1;
    const errorMsg = getImageUrlError(trimmed);
    if (errorMsg) {
      imageErrors[idx] = errorMsg;
    }
  });

  const imagesSummary =
    nonEmptyCount > maxImages ? `Maximum ${maxImages} product images allowed.` : '';

  return {
    imagesSummary,
    imageErrors: imageErrors.some(Boolean) ? imageErrors : [],
  };
}

export function buildImagesPayload(images) {
  if (!Array.isArray(images)) return [];
  return images.map((entry) => extractImageUrl(entry).trim()).filter(Boolean);
}

export function ImageUrlPreview({ url, altText, initialLoadState }) {
  const trimmed = url.trim();
  const isValid = Boolean(trimmed) && isSafeHttpUrl(trimmed);
  const imgRef = useRef(null);
  const [loadState, setLoadState] = useState(
    () => initialLoadState || (isValid ? 'loading' : 'idle')
  );

  useEffect(() => {
    if (initialLoadState) {
      setLoadState(initialLoadState);
      return;
    }
    if (!isValid) {
      setLoadState('idle');
      return;
    }
    const el = imgRef.current;
    if (el && el.complete) {
      setLoadState(el.naturalWidth > 0 ? 'loaded' : 'error');
      return;
    }
    setLoadState('loading');
  }, [isValid, trimmed, initialLoadState]);

  return (
    <div className="flex shrink-0 items-center gap-3">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gold/25 bg-obsidian">
        {!isValid && (
          <div className="flex flex-col items-center justify-center text-silver/60">
            <ImageIcon size={18} aria-hidden="true" />
          </div>
        )}

        {isValid && loadState === 'error' && (
          <div
            role="status"
            aria-label="Image preview failed to load"
            className="flex flex-col items-center justify-center px-1 text-center text-amber-300"
          >
            <ImageOff size={16} aria-hidden="true" />
            <span className="mt-0.5 text-[10px] leading-tight">Unavailable</span>
          </div>
        )}

        {isValid && loadState !== 'error' && (
          <img
            ref={imgRef}
            src={trimmed}
            alt={altText}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoadState('loaded')}
            onError={() => setLoadState('error')}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="min-w-0 sm:hidden">
        {!trimmed && <p className="text-xs text-silver">No URL entered</p>}
        {trimmed && !isValid && <p className="text-xs text-red-400">Invalid URL</p>}
        {isValid && loadState === 'loading' && (
          <p className="text-xs text-silver">Loading preview...</p>
        )}
        {isValid && loadState === 'loaded' && (
          <p className="text-xs text-emerald-300">Preview ready</p>
        )}
        {isValid && loadState === 'error' && (
          <p className="text-xs text-amber-300">Preview unavailable</p>
        )}
      </div>
    </div>
  );
}

const inputClass = (hasError) =>
  `w-full min-h-[46px] rounded-xl border bg-obsidian px-3.5 py-2.5 text-base text-ivory placeholder:text-silver/70 transition-colors focus:outline-none sm:text-sm ${
    hasError ? 'border-red-400 focus:border-red-400' : 'border-line focus:border-gold'
  }`;

export default function ImageUrlFields({
  images = [],
  errors = [],
  summaryError = '',
  touched = {},
  submittedOnce = false,
  disabled = false,
  productName = '',
  maxImages = MAX_PRODUCT_IMAGES,
  onAddImage,
  onRemoveImage,
  onChangeImage,
  onBlurImage,
}) {
  const nonEmptyCount = images.filter((entry) => extractImageUrl(entry).trim() !== '').length;
  const canAddMore = !disabled && images.length < maxImages;

  return (
    <section
      aria-labelledby="product-images-heading"
      className="space-y-4 rounded-2xl border border-line bg-charcoal p-5 shadow-card sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="product-images-heading" className="font-display text-xl font-semibold text-ivory">
            Product Image URLs
          </h2>
          <p className="mt-1 text-xs text-silver">
            Paste up to {maxImages} valid HTTP or HTTPS image URLs ({nonEmptyCount}/{maxImages} set). The first image is used as the primary product image.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddImage}
          disabled={!canAddMore}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold/40 bg-obsidian px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={14} />
          <span>Add Image URL</span>
        </button>
      </div>

      {submittedOnce && summaryError && (
        <p role="alert" className="text-xs text-red-400">
          {summaryError}
        </p>
      )}

      <div className="space-y-3">
        {images.map((entry, idx) => {
          const rowKey = typeof entry === 'string' ? `fallback-${idx}` : entry?.id || `fallback-${idx}`;
          const rawUrl = extractImageUrl(entry);
          const trimmed = rawUrl.trim();
          const showError = submittedOnce || touched[`image-${rowKey}`] || touched[`image-${idx}`];
          const imgErr = showError ? errors[idx] : undefined;
          const previewAlt = productName.trim()
            ? `${productName.trim()} preview ${idx + 1}`
            : `Product image ${idx + 1} preview`;

          const inputId = `product-image-${rowKey}`;
          const errorId = `${inputId}-error`;
          const isOnlyEmptyRow = images.length <= 1 && rawUrl === '';
          const removeLabel =
            images.length <= 1 && rawUrl !== ''
              ? `Clear image URL ${idx + 1}`
              : `Remove image URL ${idx + 1}`;

          return (
            <div
              key={rowKey}
              className="flex flex-col gap-3 rounded-xl border border-line bg-obsidian/40 p-3.5 sm:flex-row sm:items-start"
            >
              <ImageUrlPreview url={rawUrl} altText={previewAlt} />

              <div className="min-w-0 flex-1">
                <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-silver">
                  Image URL {idx + 1}
                  {idx === 0 && <span className="ml-1.5 text-gold-light">(Primary)</span>}
                </label>
                <input
                  id={inputId}
                  name={`product-image-${idx}`}
                  type="url"
                  disabled={disabled}
                  placeholder="https://example.com/images/product.jpg"
                  value={rawUrl}
                  onChange={(e) => onChangeImage?.(rowKey, e.target.value)}
                  onBlur={() => onBlurImage?.(rowKey)}
                  aria-invalid={Boolean(imgErr)}
                  aria-describedby={imgErr ? errorId : undefined}
                  className={inputClass(Boolean(imgErr))}
                />
                {imgErr ? (
                  <p id={errorId} role="alert" className="mt-1.5 text-xs text-red-400">
                    {imgErr}
                  </p>
                ) : (
                  trimmed &&
                  isSafeHttpUrl(trimmed) && (
                    <p className="mt-1 hidden text-xs text-silver sm:block">
                      Valid URL format. Preview shows live load status.
                    </p>
                  )
                )}
              </div>

              <div className="flex items-start justify-end sm:mt-[22px] sm:pt-0">
                <button
                  type="button"
                  onClick={() => onRemoveImage?.(rowKey)}
                  disabled={disabled || isOnlyEmptyRow}
                  aria-label={removeLabel}
                  title={isOnlyEmptyRow ? 'At least one URL field stays available.' : removeLabel}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line px-3.5 text-xs font-medium text-silver transition-colors hover:border-red-400/60 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={14} />
                  <span className="sm:hidden">{images.length <= 1 && rawUrl !== '' ? 'Clear' : 'Remove'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
