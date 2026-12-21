import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import categories from '../../data/categories';
import siteConfig from '../../data/siteConfig';
import { formatPrice } from '../../utils/formatPrice';
import { buildWhatsAppProductUrl } from '../../utils/whatsappUtils';
import RatingStars from '../common/RatingStars';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const [variantIdx, setVariantIdx] = useState(0);

  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const activeVariantIdx = variantIdx < variants.length ? variantIdx : 0;
  const variant = variants[activeVariantIdx] || null;
  const primaryImage = product?.image || product?.images?.[0] || '';
  const categoryName = categories.find((c) => c.slug === product?.category)?.name;
  const hasRating =
    (typeof product?.rating === 'number' && product.rating > 0) ||
    (typeof product?.reviews === 'number' && product.reviews > 0);

  const whatsappOrderUrl = buildWhatsAppProductUrl(product, variant, {
    storeNumber: import.meta.env.VITE_STORE_WHATSAPP_NUMBER,
    fallbackNumber: siteConfig.contact?.whatsappNumber,
    storeName: siteConfig.name,
  });

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-none border border-[#EAE4D7] bg-white shadow-[0_2px_12px_rgba(24,22,19,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A244]/55 hover:shadow-[0_14px_30px_rgba(24,22,19,0.08)]">
      <div className="aspect-[4/3] w-full overflow-hidden rounded-none border-b border-[#EAE4D7] bg-[#FAF8F3] sm:aspect-square">
        <ProductImage
          src={primaryImage}
          alt={`${product?.name || 'Product'} — ${categoryName || 'Dry Fruits & Nuts'}`}
          category={product?.category}
          className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col px-2.5 py-1.5 sm:p-5">
        <p className="text-[10px] font-semibold uppercase leading-tight tracking-[0.14em] text-[#8C6A1D] sm:text-[11px] sm:leading-normal sm:tracking-[0.2em]">{categoryName}</p>
        <h3 className="mt-0.5 line-clamp-2 min-h-[1.9rem] font-sans text-sm font-semibold leading-tight !text-[#181613] min-[375px]:text-[15px] sm:mt-1.5 sm:min-h-[3.1rem] sm:text-lg sm:leading-snug">
          {product?.name}
        </h3>
        {hasRating && (
          <div className="mt-0 sm:mt-2">
            <RatingStars rating={product?.rating} reviews={product?.reviews} />
          </div>
        )}
        <p className="mb-1 mt-0.5 line-clamp-2 text-xs leading-snug text-[#5B564E] sm:mb-0 sm:mt-2.5 sm:text-sm sm:leading-relaxed">{product?.description}</p>

        <div className="mt-auto space-y-0.5 border-t border-[#EAE4D7] pt-1 sm:space-y-3 sm:pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6B645A] sm:text-[11px]">
              Price
            </span>
            <p className="text-base font-semibold tabular-nums text-[#8C6A1D] min-[375px]:text-lg sm:text-xl">
              {variant ? formatPrice(variant.price) : 'Unavailable'}
            </p>
          </div>

          {variants.length > 1 ? (
            <div className="flex flex-wrap gap-1 sm:gap-1.5" role="group" aria-label="Choose weight">
              {variants.map((v, i) => (
                <button
                  key={v.weight}
                  type="button"
                  onClick={() => setVariantIdx(i)}
                  aria-pressed={i === activeVariantIdx}
                  className={`min-h-[44px] rounded-full border px-2 py-1 text-xs font-medium tabular-nums transition-colors sm:px-3.5 sm:py-1.5 ${
                    i === activeVariantIdx
                      ? 'border-[#C9A244] bg-[#C9A244] font-semibold text-[#141311]'
                      : 'border-[#DDD5C4] bg-[#FAF8F3] text-[#5B564E] hover:border-[#C9A244]/70 hover:text-[#181613]'
                  }`}
                >
                  {v.weight}
                </button>
              ))}
            </div>
          ) : variant ? (
            <div>
              <span className="inline-flex min-h-[44px] items-center rounded-full border border-[#DDD5C4] bg-[#FAF8F3] px-2.5 py-1 text-xs font-medium tabular-nums text-[#5B564E] sm:px-3.5">
                {variant.weight}
              </span>
            </div>
          ) : null}
        </div>

        {whatsappOrderUrl && (
          <a
            href={whatsappOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-[#C9A244]/85 bg-white px-2.5 py-1.5 text-center text-xs font-semibold tracking-normal text-[#85641A] transition-colors duration-300 hover:border-[#C9A244] hover:bg-[#C9A244] hover:text-[#141311] min-[375px]:px-3 sm:mt-4 sm:min-h-[48px] sm:gap-2 sm:px-5 sm:py-3 sm:text-sm sm:tracking-wide"
          >
            <MessageCircle size={16} aria-hidden="true" className="shrink-0" />
            <span>Order on WhatsApp</span>
          </a>
        )}
      </div>
    </article>
  );
}
