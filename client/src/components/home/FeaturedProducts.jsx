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
    <section className="section-pad">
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
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className="animate-pulse overflow-hidden rounded-none border border-line bg-charcoal shadow-card">
                <div className="aspect-square w-full bg-obsidian-900" />
                <div className="space-y-3 p-4 sm:p-5">
                  <div className="h-3 w-20 bg-obsidian-700" />
                  <div className="h-5 w-3/4 bg-obsidian-700" />
                  <div className="h-3.5 w-full bg-obsidian-700" />
                  <div className="pt-2 flex gap-2">
                    <div className="h-8 w-16 rounded-full bg-obsidian-700" />
                    <div className="h-8 w-16 rounded-full bg-obsidian-700" />
                  </div>
                  <div className="mt-2 h-12 w-full rounded-full bg-obsidian-700" />
                </div>
              </div>
            ))}
            <span className="sr-only">Loading featured products...</span>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-12 flex flex-col gap-4 rounded-2xl border border-red-500/40 bg-red-950/50 p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3 text-sm text-red-200">
              <TriangleAlert size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-ivory">Could not load featured products</p>
                <p className="mt-1 text-red-200/90">{error}</p>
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
          <div className="mt-12 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p._id || p.id || p.slug} delay={i * 80} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        )}

        {!loading && !error && featured.length === 0 && (
          <div
            role="status"
            className="mt-12 rounded-2xl border border-dashed border-line bg-charcoal px-6 py-12 text-center"
          >
            <h3 className="text-xl font-semibold text-ivory">Featured picks coming soon</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-silver">
              Explore our full collection to browse all available products.
            </p>
          </div>
        )}

        <div className="mt-12 text-center">
          <Button to="/shop" variant="outline">Browse Full Collection</Button>
        </div>
      </Container>
    </section>
  );
}
