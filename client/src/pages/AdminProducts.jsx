import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Package,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Star,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react';
import categories from '../data/categories';
import useDebounce from '../hooks/useDebounce';
import { formatPrice } from '../utils/formatPrice';
import { SORT_OPTIONS } from '../utils/productFilters';
import {
  deleteAdminProduct,
  listAdminProducts,
  updateAdminProductStatus,
} from '../services/adminProductService';
import ProductImage from '../components/product/ProductImage';
import DeleteProductDialog from '../components/admin/DeleteProductDialog';
import ToggleProductStatusDialog from '../components/admin/ToggleProductStatusDialog';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const LIMIT_OPTIONS = [10, 20, 50];

export function getPriceRangeLabel(variants) {
  if (!Array.isArray(variants) || variants.length === 0) return '—';
  const prices = variants
    .map((v) => v?.price)
    .filter((p) => typeof p === 'number' && Number.isFinite(p) && p > 0);

  if (prices.length === 0) return '—';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatPrice(min) : `${formatPrice(min)} – ${formatPrice(max)}`;
}

export function getTotalStock(variants) {
  if (!Array.isArray(variants) || variants.length === 0) return null;
  const stocks = variants
    .map((v) => v?.stock)
    .filter((s) => typeof s === 'number' && Number.isInteger(s) && s >= 0);

  if (stocks.length === 0) return null;
  return stocks.reduce((sum, s) => sum + s, 0);
}

export function hasLowStockVariant(variants, threshold = 5) {
  if (!Array.isArray(variants) || variants.length === 0) return false;
  return variants.some(
    (v) => typeof v?.stock === 'number' && Number.isInteger(v.stock) && v.stock >= 0 && v.stock <= threshold
  );
}

function getCategoryName(slug) {
  return categories.find((c) => c.slug === slug)?.name || slug || '—';
}

const selectCls =
  'min-h-[46px] w-full appearance-none rounded-xl border border-[#DDD5C4] bg-white py-2.5 pl-4 pr-10 text-base text-[#181613] transition-colors focus:border-[#C9A244] focus:outline-none sm:text-sm';

export default function AdminProducts() {
  const location = useLocation();
  const [notice, setNotice] = useState(() => location.state?.notice || '');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const deletingRef = useRef(false);

  const [productToToggle, setProductToToggle] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [statusError, setStatusError] = useState('');
  const togglingRef = useRef(false);

  const debouncedRaw = useDebounce(searchInput, 250);
  // Clearing search should trigger immediately without waiting for debounce.
  const debouncedSearch = searchInput.trim() === '' ? '' : debouncedRaw.trim();

  const prevSearchRef = useRef(debouncedSearch);
  const abortRef = useRef(null);
  const requestSeqRef = useRef(0);

  const loadProducts = useCallback(async (params) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestSeq = ++requestSeqRef.current;

    setLoading(true);
    setError('');

    try {
      const data = await listAdminProducts(params, controller.signal);
      if (requestSeq !== requestSeqRef.current) return;

      if (data?.success && Array.isArray(data.products)) {
        setProducts(data.products);
        setPagination(
          data.pagination || {
            page: params.page,
            limit: params.limit,
            total: data.products.length,
            totalPages: data.products.length > 0 ? 1 : 0,
          }
        );
      } else {
        setProducts([]);
        setError('Unexpected response while loading products.');
      }
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      if (requestSeq !== requestSeqRef.current) return;

      setProducts([]);
      const message = err.response
        ? err.response.data?.message || 'Could not load products.'
        : 'Unable to reach the server to load products.';
      setError(message);
    } finally {
      if (requestSeq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (prevSearchRef.current !== debouncedSearch) {
      prevSearchRef.current = debouncedSearch;
      if (page !== 1) {
        setPage(1);
        return undefined;
      }
    }

    loadProducts({
      search: debouncedSearch,
      category,
      status,
      sort,
      page,
      limit,
    });

    return () => abortRef.current?.abort();
  }, [debouncedSearch, category, status, sort, page, limit, refreshTick, loadProducts]);

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSort(e.target.value);
    setPage(1);
  };

  const handleLimitChange = (e) => {
    setLimit(Number(e.target.value));
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput('');
    setCategory('all');
    setStatus('all');
    setSort('featured');
    setPage(1);
  };

  const handleOpenDeleteDialog = (product) => {
    setDeleteError('');
    setProductToDelete(product);
  };

  const handleCloseDeleteDialog = () => {
    if (deletingRef.current) return;
    setProductToDelete(null);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete || deletingRef.current) return;

    deletingRef.current = true;
    setDeleting(true);
    setDeleteError('');

    const targetId = productToDelete._id || productToDelete.id || productToDelete.slug;
    const deletedName = productToDelete.name || 'Product';

    try {
      await deleteAdminProduct(targetId);
      setProductToDelete(null);
      setDeleteError('');
      setNotice(`Product "${deletedName}" deleted permanently.`);

      if (products.length === 1 && currentPage > 1) {
        setPage(currentPage - 1);
      } else {
        setRefreshTick((t) => t + 1);
      }
    } catch (err) {
      const message = err.response
        ? err.response.data?.message || 'Could not delete product. Please try again.'
        : 'Unable to reach the server to delete the product. Please try again.';
      setDeleteError(message);
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  const handleOpenToggleDialog = (product) => {
    setStatusError('');
    setProductToToggle(product);
  };

  const handleCloseToggleDialog = () => {
    if (togglingRef.current) return;
    setProductToToggle(null);
    setStatusError('');
  };

  const handleConfirmStatusToggle = async () => {
    if (!productToToggle || togglingRef.current) return;

    togglingRef.current = true;
    setToggling(true);
    setStatusError('');

    const targetId = productToToggle._id || productToToggle.id || productToToggle.slug;
    const nextIsActive = !Boolean(productToToggle.isActive);
    const targetName = productToToggle.name || 'Product';

    try {
      const result = await updateAdminProductStatus(targetId, nextIsActive);
      const updatedProduct = result?.product;

      setProductToToggle(null);
      setStatusError('');
      setNotice(`Product "${updatedProduct?.name || targetName}" is now ${nextIsActive ? 'Active' : 'Inactive'}.`);

      if (status === 'all') {
        setProducts((prev) =>
          prev.map((item) => {
            const itemKey = item._id || item.id || item.slug;
            if (itemKey !== targetId) return item;
            return updatedProduct || { ...item, isActive: nextIsActive };
          })
        );
      } else if (products.length === 1 && currentPage > 1) {
        setPage(currentPage - 1);
      } else {
        setRefreshTick((t) => t + 1);
      }
    } catch (err) {
      const message = err.response
        ? err.response.data?.message || 'Could not update product status. Please try again.'
        : 'Unable to reach the server to update product status. Please try again.';
      setStatusError(message);
    } finally {
      togglingRef.current = false;
      setToggling(false);
    }
  };

  const hasActiveFilters = Boolean(debouncedSearch || category !== 'all' || status !== 'all');
  const totalProducts = pagination.total ?? 0;
  const totalPages = pagination.totalPages ?? 0;
  const currentPage = pagination.page ?? page;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* A. Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow !text-[#8C6A1D]">Catalog</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
            <h1 id="admin-products-heading" className="font-display text-3xl font-semibold !text-[#181613] sm:text-4xl">
              Products
            </h1>
            {!loading && !error && (
              <span
                role="status"
                aria-live="polite"
                className="rounded-full border border-[#DDD5C4] bg-[#FAF8F3] px-3 py-0.5 text-xs font-medium text-[#5B564E]"
              >
                {totalProducts} {totalProducts === 1 ? 'product' : 'products'}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-[#5B564E]">
            Browse and filter catalog items, weight variant prices, stock totals, and active status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <Link
            to="/admin/products/new"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#C9A244] px-5 py-2.5 text-sm font-semibold text-[#141311] transition-colors hover:bg-[#B89135]"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </Link>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#DDD5C4] bg-white px-5 py-2.5 text-sm font-medium text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-900"
        >
          <span className="flex items-center gap-2.5">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-100 hover:text-emerald-950"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* B–E. Search, Category, Status, Sort Controls */}
      <section
        role="search"
        aria-label="Filter products"
        className="rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] p-4 shadow-[0_2px_12px_rgba(24,22,19,0.04)] sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <label htmlFor="admin-product-search" className="sr-only">
              Search products by name
            </label>
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B645A]"
            />
            <input
              id="admin-product-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by product name..."
              className="min-h-[46px] w-full rounded-xl border border-[#DDD5C4] bg-white py-2.5 pl-10 pr-12 text-base text-[#181613] placeholder:text-[#8A8378] transition-colors focus:border-[#C9A244] focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[#6B645A] hover:bg-[#FAF8F3] hover:text-[#181613]"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="relative lg:col-span-3">
            <label htmlFor="admin-product-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="admin-product-category"
              value={category}
              onChange={handleCategoryChange}
              className={selectCls}
            >
              <option value="all" className="bg-white text-[#181613]">
                All Categories
              </option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug} className="bg-white text-[#181613]">
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B645A]"
            />
          </div>

          <div className="relative lg:col-span-2">
            <label htmlFor="admin-product-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="admin-product-status"
              value={status}
              onChange={handleStatusChange}
              className={selectCls}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value} className="bg-white text-[#181613]">
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B645A]"
            />
          </div>

          <div className="relative sm:col-span-2 lg:col-span-2">
            <label htmlFor="admin-product-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="admin-product-sort"
              value={sort}
              onChange={handleSortChange}
              className={selectCls}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value} className="bg-white text-[#181613]">
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B645A]"
            />
          </div>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="space-y-3 rounded-2xl border border-[#EAE4D7] bg-white p-5 shadow-[0_2px_12px_rgba(24,22,19,0.04)]"
        >
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex animate-pulse items-center justify-between gap-4 border-b border-[#EAE4D7] pb-4 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 rounded-lg bg-[#FAF8F3]" />
                <div className="space-y-2">
                  <div className="h-4 w-40 rounded bg-[#EAE4D7]" />
                  <div className="h-3 w-24 rounded bg-[#FAF8F3]" />
                </div>
              </div>
              <div className="hidden h-4 w-24 rounded bg-[#EAE4D7] sm:block" />
              <div className="hidden h-4 w-20 rounded bg-[#FAF8F3] md:block" />
              <div className="h-6 w-16 rounded-full bg-[#EAE4D7]" />
            </div>
          ))}
          <span className="sr-only">Loading products...</span>
        </div>
      )}

      {/* API Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 text-sm text-red-800">
            <TriangleAlert size={20} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold text-[#181613]">Failed to load products</p>
              <p className="mt-1 text-red-700">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#C9A244] px-6 py-2.5 text-sm font-semibold text-[#141311] transition-colors hover:bg-[#B89135]"
          >
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty Catalog / No Search Results States */}
      {!loading && !error && products.length === 0 && (
        <div
          role="status"
          className="flex flex-col items-center rounded-2xl border border-dashed border-[#DDD5C4] bg-[#FAF8F3] px-6 py-14 text-center shadow-[0_2px_12px_rgba(24,22,19,0.03)]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2D6B8] bg-white text-[#8C6A1D]">
            {hasActiveFilters ? <Package size={22} /> : <Inbox size={22} />}
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold !text-[#181613]">
            {hasActiveFilters ? 'No matching products found' : 'No products in catalog yet'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#5B564E]">
            {hasActiveFilters
              ? 'No products matched your search or filter criteria. Try adjusting or resetting the filters.'
              : 'Products saved in your MongoDB database will appear here once added.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C9A244]/85 bg-white px-6 py-2.5 text-sm font-semibold text-[#85641A] transition-colors hover:border-[#C9A244] hover:bg-[#C9A244] hover:text-[#141311]"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* F. Responsive Product Listing */}
      {!loading && !error && products.length > 0 && (
        <>
          {/* Desktop Semantic Table */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="admin-products-heading"
            className="hidden overflow-x-auto rounded-2xl border border-[#EAE4D7] bg-white shadow-[0_2px_12px_rgba(24,22,19,0.04)] lg:block"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE4D7] bg-[#FAF8F3] text-xs font-semibold uppercase tracking-wider text-[#5B564E]">
                  <th scope="col" className="px-5 py-3.5">Product</th>
                  <th scope="col" className="px-4 py-3.5">Category</th>
                  <th scope="col" className="px-4 py-3.5">Price Range</th>
                  <th scope="col" className="px-4 py-3.5">Total Stock</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4D7]">
                {products.map((product) => {
                  const key = product._id || product.id || product.slug;
                  const priceLabel = getPriceRangeLabel(product.variants);
                  const totalStock = getTotalStock(product.variants);
                  const lowStock = hasLowStockVariant(product.variants);
                  const variantCount = Array.isArray(product.variants) ? product.variants.length : 0;

                  return (
                    <tr key={key} className="transition-colors hover:bg-[#FAF8F3]/80">
                      <th scope="row" className="px-5 py-4 font-normal">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#EAE4D7] bg-[#FAF8F3]">
                            <ProductImage
                              src={product.image || product.images?.[0] || ''}
                              alt={product.name || 'Product'}
                              category={product.category}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#181613]">
                              {product.name || 'Unnamed Product'}
                            </p>
                            <p className="truncate text-xs text-[#6B645A]">
                              {product.slug ? `/${product.slug}` : 'No slug'}
                            </p>
                          </div>
                        </div>
                      </th>
                      <td className="whitespace-nowrap px-4 py-4 text-[#5B564E]">
                        {getCategoryName(product.category)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium tabular-nums text-[#181613]">
                        {priceLabel}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                        {totalStock === null ? (
                          <span className="text-[#6B645A]">—</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-medium ${
                                lowStock ? 'text-amber-700' : 'text-[#181613]'
                              }`}
                            >
                              {totalStock} {totalStock === 1 ? 'unit' : 'units'}
                            </span>
                            {variantCount > 0 && (
                              <span className="text-xs text-[#6B645A]">
                                ({variantCount} {variantCount === 1 ? 'var' : 'vars'})
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              product.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-[#DDD5C4] bg-[#FAF8F3] text-[#5B564E]'
                            }`}
                          >
                            {product.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {product.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A244]/45 bg-[#C9A244]/10 px-2.5 py-0.5 text-xs font-medium text-[#8C6A1D]">
                              <Star size={11} className="fill-current" />
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenToggleDialog(product)}
                            aria-label={`${product.isActive ? 'Deactivate' : 'Activate'} ${product.name || 'product'}`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DDD5C4] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5B564E] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D]"
                          >
                            <Power size={13} />
                            <span>{product.isActive ? 'Deactivate' : 'Activate'}</span>
                          </button>
                          <Link
                            to={`/admin/products/${encodeURIComponent(key)}/edit`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DDD5C4] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D]"
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteDialog(product)}
                            aria-label={`Delete ${product.name || 'product'}`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DDD5C4] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5B564E] transition-colors hover:border-red-400 hover:text-red-600"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Card Layout */}
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden" aria-label="Products list">
            {products.map((product) => {
              const key = product._id || product.id || product.slug;
              const priceLabel = getPriceRangeLabel(product.variants);
              const totalStock = getTotalStock(product.variants);
              const lowStock = hasLowStockVariant(product.variants);

              return (
                <li
                  key={key}
                  className="rounded-2xl border border-[#EAE4D7] bg-white p-4 shadow-[0_2px_10px_rgba(24,22,19,0.04)]"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#EAE4D7] bg-[#FAF8F3]">
                      <ProductImage
                        src={product.image || product.images?.[0] || ''}
                        alt={product.name || 'Product'}
                        category={product.category}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#181613]">
                        {product.name || 'Unnamed Product'}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#6B645A]">
                        {getCategoryName(product.category)} · {product.slug ? `/${product.slug}` : 'No slug'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            product.isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-[#DDD5C4] bg-[#FAF8F3] text-[#5B564E]'
                          }`}
                        >
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {product.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A244]/45 bg-[#C9A244]/10 px-2.5 py-0.5 text-xs font-medium text-[#8C6A1D]">
                            <Star size={11} className="fill-current" />
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EAE4D7] pt-3 text-sm">
                    <div>
                      <p className="text-xs text-[#6B645A]">Price Range</p>
                      <p className="mt-0.5 font-medium tabular-nums text-[#181613]">{priceLabel}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B645A]">Total Stock</p>
                      <p className={`mt-0.5 font-medium tabular-nums ${lowStock ? 'text-amber-700' : 'text-[#181613]'}`}>
                        {totalStock === null ? '—' : `${totalStock} ${totalStock === 1 ? 'unit' : 'units'}`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#EAE4D7] pt-3 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => handleOpenToggleDialog(product)}
                      className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#DDD5C4] bg-white px-3 py-2 text-xs font-semibold text-[#5B564E] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D] sm:col-span-1"
                    >
                      <Power size={13} />
                      <span>{product.isActive ? 'Deactivate' : 'Activate'}</span>
                    </button>
                    <Link
                      to={`/admin/products/${encodeURIComponent(key)}/edit`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#DDD5C4] bg-white px-3 py-2 text-xs font-semibold text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D]"
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenDeleteDialog(product)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#DDD5C4] bg-white px-3 py-2 text-xs font-semibold text-[#5B564E] transition-colors hover:border-red-400 hover:text-red-600"
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* G. Pagination Bar */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] px-4 py-3.5 shadow-[0_2px_10px_rgba(24,22,19,0.03)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#5B564E] sm:text-sm">
              <span className="tabular-nums">
                Page <strong className="text-[#181613]">{currentPage}</strong> of{' '}
                <strong className="text-[#181613]">{Math.max(1, totalPages)}</strong>
                <span className="mx-2 text-[#DDD5C4]">|</span>
                {totalProducts} total {totalProducts === 1 ? 'product' : 'products'}
              </span>

              <label htmlFor="admin-product-limit" className="sr-only">
                Products per page
              </label>
              <div className="relative">
                <select
                  id="admin-product-limit"
                  value={limit}
                  onChange={handleLimitChange}
                  className="min-h-[44px] appearance-none rounded-lg border border-[#DDD5C4] bg-white py-1.5 pl-3 pr-8 text-base text-[#181613] transition-colors focus:border-[#C9A244] focus:outline-none sm:min-h-[40px] sm:text-xs"
                >
                  {LIMIT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-white text-[#181613]">
                      {opt} / page
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#6B645A]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1 || loading}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DDD5C4] bg-white px-4 py-1.5 text-xs font-semibold text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[40px]"
              >
                <ChevronLeft size={15} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(Math.max(1, totalPages), p + 1))}
                disabled={currentPage >= totalPages || loading}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DDD5C4] bg-white px-4 py-1.5 text-xs font-semibold text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[40px]"
              >
                <span>Next</span>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}

      <DeleteProductDialog
        product={productToDelete}
        deleting={deleting}
        error={deleteError}
        onCancel={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
      />

      <ToggleProductStatusDialog
        product={productToToggle}
        toggling={toggling}
        error={statusError}
        onCancel={handleCloseToggleDialog}
        onConfirm={handleConfirmStatusToggle}
      />
    </div>
  );
}
