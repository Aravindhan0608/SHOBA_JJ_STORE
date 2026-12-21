import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, RefreshCw, TriangleAlert } from 'lucide-react';
import categories from '../data/categories';
import useDebounce from '../hooks/useDebounce';
import { listPublicProducts } from '../services/productService';
import Container from '../components/common/Container';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import SearchBar from '../components/product/SearchBar';
import SortSelect from '../components/product/SortSelect';
import CategoryFilter from '../components/product/CategoryFilter';
import ProductCard from '../components/product/ProductCard';

const SHOP_PAGE_LIMIT = 12;

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const urlCategory = params.get('category');
  const category = categories.some((c) => c.slug === urlCategory) ? urlCategory : 'all';

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: SHOP_PAGE_LIMIT,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const debounced = useDebounce(search, 250);
  // Clearing the box should update instantly instead of waiting for the debounce.
  const debouncedSearch = search.trim() === '' ? '' : debounced.trim();

  const prevFiltersRef = useRef({ search: debouncedSearch, category, sort });
  const abortRef = useRef(null);
  const requestSeqRef = useRef(0);

  const loadProducts = useCallback(async (queryParams) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestSeq = ++requestSeqRef.current;

    setLoading(true);
    setError('');

    try {
      const data = await listPublicProducts(queryParams, controller.signal);
      if (requestSeq !== requestSeqRef.current) return;

      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      if (requestSeq !== requestSeqRef.current) return;

      setProducts([]);
      const message = err.response
        ? err.response.data?.message || 'Could not load products right now.'
        : 'Unable to reach the store server. Please check your connection and try again.';
      setError(message);
    } finally {
      if (requestSeq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const prev = prevFiltersRef.current;
    const filtersChanged =
      prev.search !== debouncedSearch ||
      prev.category !== category ||
      prev.sort !== sort;
    prevFiltersRef.current = { search: debouncedSearch, category, sort };

    if (filtersChanged && page !== 1) {
      setPage(1);
      return undefined;
    }

    loadProducts({
      search: debouncedSearch,
      category,
      sort,
      page,
      limit: SHOP_PAGE_LIMIT,
    });

    return () => abortRef.current?.abort();
  }, [debouncedSearch, category, sort, page, refreshTick, loadProducts]);

  // The category lives in the URL so Home and footer links land on the right filter.
  const setCategory = (slug) => {
    const next = new URLSearchParams(params);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setParams(next, { replace: true });
    setPage(1);
  };

  const handleSortChange = (nextSort) => {
    setSort(nextSort);
    setPage(1);
  };

  const resetAll = () => {
    setSearch('');
    setSort('featured');
    setCategory('all');
    setPage(1);
  };

  const activeName = categories.find((c) => c.slug === category)?.name;
  const hasActiveFilters = Boolean(debouncedSearch || category !== 'all');
  const totalProducts = pagination.total ?? products.length;
  const totalPages = pagination.totalPages ?? 0;
  const currentPage = pagination.page ?? page;

  return (
    <>
      <PageHeader
        eyebrow="Shop"
        title="Our Collection"
        text="Premium dry fruits and nuts, handpicked for quality and packed fresh."
      />

      <section className="bg-white py-10 sm:py-12 md:py-16">
        <Container>
          <div className="border-b border-[#EAE4D7] pb-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="w-full md:w-80 lg:w-96"><SearchBar value={search} onChange={setSearch} /></div>
              <SortSelect value={sort} onChange={handleSortChange} />
            </div>
            <div className="mt-5"><CategoryFilter active={category} onChange={setCategory} /></div>
          </div>

          {!loading && !error && (
            <p className="mt-7 text-sm text-[#5B564E]" role="status" aria-live="polite">
              Showing{' '}
              <strong className="font-medium text-[#181613]">
                {totalPages > 1 ? `${products.length} of ${totalProducts}` : totalProducts}
              </strong>{' '}
              product{totalProducts === 1 ? '' : 's'}
              {activeName ? <> in <span className="font-medium text-[#8C6A1D]">{activeName}</span></> : ''}
              {debouncedSearch ? ` for “${debouncedSearch}”` : ''}
            </p>
          )}

          {loading && (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
            >
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="animate-pulse overflow-hidden rounded-xl border border-[#EAE4D7] bg-white shadow-[0_2px_12px_rgba(24,22,19,0.04)]"
                >
                  <div className="aspect-square w-full bg-[#FAF8F3]" />
                  <div className="space-y-2.5 p-2.5 min-[375px]:p-3 sm:space-y-3 sm:p-5">
                    <div className="h-3 w-20 bg-[#EAE4D7]" />
                    <div className="h-5 w-3/4 bg-[#EAE4D7]" />
                    <div className="h-3.5 w-full bg-[#EAE4D7]" />
                    <div className="flex gap-2 pt-2">
                      <div className="h-8 w-16 rounded-full bg-[#EAE4D7]" />
                      <div className="h-8 w-16 rounded-full bg-[#EAE4D7]" />
                    </div>
                    <div className="mt-2 h-12 w-full rounded-full bg-[#EAE4D7]" />
                  </div>
                </div>
              ))}
              <span className="sr-only">Loading products...</span>
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="mt-7 flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3 text-sm text-red-800">
                <TriangleAlert size={20} className="mt-0.5 shrink-0 text-red-600" />
                <div>
                  <p className="font-semibold text-[#181613]">Could not load products</p>
                  <p className="mt-1 text-red-700">{error}</p>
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

          {!loading && !error && products.length > 0 && (
            <>
              <div className="mt-6 grid grid-cols-2 items-stretch gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p._id || p.id || p.slug} product={p} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#EAE4D7] pt-6 sm:flex-row">
                  <p className="text-sm text-[#5B564E]">
                    Page <strong className="text-[#181613]">{currentPage}</strong> of{' '}
                    <strong className="text-[#181613]">{totalPages}</strong>
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage <= 1 || loading}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DDD5C4] bg-white px-5 py-2 text-xs font-semibold text-[#181613] transition-colors hover:border-[#C9A244]/70 hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <ChevronLeft size={15} />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage >= totalPages || loading}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DDD5C4] bg-white px-5 py-2 text-xs font-semibold text-[#181613] transition-colors hover:border-[#C9A244]/70 hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <span>Next</span>
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="mt-6 rounded-2xl border border-dashed border-[#DDD5C4] bg-[#FAF8F3] px-6 py-16 text-center">
              <h2 className="text-2xl font-semibold !text-[#181613]">
                {hasActiveFilters ? 'No products found' : 'No products available yet'}
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm text-[#5B564E]">
                {hasActiveFilters
                  ? 'Try a different search term or browse another category.'
                  : 'Please check back soon for freshly stocked dry fruits and nuts.'}
              </p>
              {hasActiveFilters && (
                <Button variant="gold" onClick={resetAll} className="mt-6">Reset filters</Button>
              )}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
