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
    <article className="group flex h-full flex-col overflow-hidden rounded-none border border-line bg-charcoal shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/45 hover:shadow-lift">
      <div className="aspect-square w-full overflow-hidden border-b border-line bg-obsidian-900">
        <ProductImage
          src={primaryImage}
          alt={`${product?.name || 'Product'} — ${categoryName || 'Dry Fruits & Nuts'}`}
          category={product?.category}
          className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">{categoryName}</p>
        <h3 className="mt-1.5 line-clamp-2 min-h-[3.1rem] font-sans text-lg font-semibold leading-snug text-ivory">
          {product?.name}
        </h3>
        {hasRating && (
          <div className="mt-2">
            <RatingStars rating={product?.rating} reviews={product?.reviews} />
          </div>
        )}
        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-silver">{product?.description}</p>

        <div className="mt-auto space-y-3 border-t border-line/70 pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-silver">
              Price
            </span>
            <p className="text-xl font-semibold tabular-nums text-gold-light">
              {variant ? formatPrice(variant.price) : 'Unavailable'}
            </p>
          </div>

          {variants.length > 1 ? (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose weight">
              {variants.map((v, i) => (
                <button
                  key={v.weight}
                  type="button"
                  onClick={() => setVariantIdx(i)}
                  aria-pressed={i === activeVariantIdx}
                  className={`min-h-[44px] rounded-full border px-3.5 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                    i === activeVariantIdx
                      ? 'border-gold bg-gold font-semibold text-obsidian'
                      : 'border-line bg-obsidian/60 text-silver hover:border-gold/60 hover:text-ivory'
                  }`}
                >
                  {v.weight}
                </button>
              ))}
            </div>
          ) : variant ? (
            <div>
              <span className="inline-flex min-h-[44px] items-center rounded-full border border-line bg-obsidian/60 px-3.5 py-1 text-xs font-medium tabular-nums text-silver">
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
            className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold/55 bg-obsidian-950 px-5 py-3 text-sm font-semibold tracking-wide text-ivory transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-obsidian"
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>Order on WhatsApp</span>
          </a>
        )}
      </div>
    </article>
  );
}
