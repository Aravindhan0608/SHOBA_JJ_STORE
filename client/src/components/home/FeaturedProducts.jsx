import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';
import { listPublicProducts } from '../../services/productService';
import Container from '../common/Container';
import SectionHeading from '../common/SectionHeading';
import Button from '../common/Button';
import Reveal from '../common/Reveal';
import ProductCard from '../product/ProductCard';

export function selectFeaturedProducts(products, maxCount = 4) {
  if (!Array.isArray(products)) return [];
  return products.filter((p) => Boolean(p?.featured)).slice(0, maxCount);
}

export default function FeaturedProducts() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const abortRef = useRef(null);
  const requestSeqRef = useRef(0);

  const loadFeatured = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestSeq = ++requestSeqRef.current;

    setLoading(true);
    setError('');

    try {
      // Backend sort=featured orders featured:true records first within the strict query schema.
      const data = await listPublicProducts({ sort: 'featured', page: 1, limit: 50 }, controller.signal);
      if (requestSeq !== requestSeqRef.current) return;

      setFeatured(selectFeaturedProducts(data.products, 4));
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      if (requestSeq !== requestSeqRef.current) return;

      setFeatured([]);
      const message = err.response
        ? err.response.data?.message || 'Could not load featured products right now.'
        : 'Unable to reach the store server to load featured products.';
      setError(message);
    } finally {
      if (requestSeq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadFeatured();
    return () => abortRef.current?.abort();
  }, [loadFeatured, refreshTick]);

  return (
    <section className="section-pad bg-white">
      <Container>
        <SectionHeading
          eyebrow="Featured Products"
          title="Customer favourites"
          text="Discover customer favourites and order directly on WhatsApp."
        />

        {loading && (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
          >
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className="animate-pulse overflow-hidden border border-[#EAE4D7] bg-white shadow-[0_2px_10px_rgba(24,22,19,0.04)]">
                <div className="aspect-square w-full bg-[#F5F1E8]" />
                <div className="space-y-2.5 p-2.5 min-[375px]:p-3 sm:space-y-3 sm:p-5">
                  <div className="h-3 w-20 bg-[#EAE4D7]" />
                  <div className="h-5 w-3/4 bg-[#EAE4D7]" />
                  <div className="h-3.5 w-full bg-[#EFECE4]" />
                  <div className="flex gap-2 pt-2">
                    <div className="h-8 w-16 rounded-full bg-[#EFECE4]" />
                    <div className="h-8 w-16 rounded-full bg-[#EFECE4]" />
                  </div>
                  <div className="mt-2 h-12 w-full rounded-full bg-[#EFECE4]" />
                </div>
              </div>
            ))}
            <span className="sr-only">Loading featured products...</span>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-12 flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3 text-sm text-red-800">
              <TriangleAlert size={20} className="mt-0.5 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold text-red-950">Could not load featured products</p>
                <p className="mt-1 text-red-800">{error}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="gold"
              onClick={() => setRefreshTick((t) => t + 1)}
              className="shrink-0"
            >
              <RefreshCw size={15} />
              <span>Retry</span>
            </Button>
          </div>
        )}

        {!loading && !error && featured.length > 0 && (
          <div className="mt-12 grid grid-cols-2 items-stretch gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p._id || p.id || p.slug} delay={i * 80} className="h-full min-w-0">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        )}

        {!loading && !error && featured.length === 0 && (
          <div
            role="status"
            className="mt-12 rounded-2xl border border-dashed border-[#DFD7C6] bg-[#FAF8F3] px-6 py-12 text-center"
          >
            <h3 className="text-xl font-semibold !text-[#181613]">Featured picks coming soon</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5B564E]">
              Explore our full collection to browse all available products.
            </p>
          </div>
        )}

        <div className="mt-12 text-center">
          <Button to="/shop" variant="gold-outline">Browse Full Collection</Button>
        </div>
      </Container>
    </section>
  );
}
