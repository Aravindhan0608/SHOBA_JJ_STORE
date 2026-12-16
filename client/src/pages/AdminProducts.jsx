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
  'min-h-[46px] w-full appearance-none rounded-xl border border-line bg-obsidian py-2.5 pl-4 pr-10 text-base text-ivory transition-colors focus:border-gold focus:outline-none sm:text-sm';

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
          <p className="eyebrow">Catalog</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
            <h1 id="admin-products-heading" className="font-display text-3xl font-semibold sm:text-4xl">
              Products
            </h1>
            {!loading && !error && (
              <span
                role="status"
                aria-live="polite"
                className="rounded-full border border-line bg-charcoal px-3 py-0.5 text-xs font-medium text-silver"
              >
                {totalProducts} {totalProducts === 1 ? 'product' : 'products'}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-silver">
            Browse and filter catalog items, weight variant prices, stock totals, and active status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <Link
            to="/admin/products/new"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-gold-light"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </Link>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-line bg-charcoal px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:border-gold/60 hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/40 px-5 py-3.5 text-sm text-emerald-200"
        >
          <span className="flex items-center gap-2.5">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss message"
            className="rounded-lg p-1 text-emerald-200/80 hover:bg-emerald-900/50 hover:text-ivory"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* B–E. Search, Category, Status, Sort Controls */}
      <section
        role="search"
        aria-label="Filter products"
        className="rounded-2xl border border-line bg-charcoal p-4 shadow-card sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <label htmlFor="admin-product-search" className="sr-only">
              Search products by name
            </label>
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-silver"
            />
            <input
              id="admin-product-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by product name..."
              className="min-h-[46px] w-full rounded-xl border border-line bg-obsidian py-2.5 pl-10 pr-10 text-base text-ivory placeholder:text-silver/70 transition-colors focus:border-gold focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-silver hover:bg-charcoal-light hover:text-ivory"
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
              <option value="all" className="bg-charcoal text-ivory">
                All Categories
              </option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug} className="bg-charcoal text-ivory">
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-silver"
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
                <option key={o.value} value={o.value} className="bg-charcoal text-ivory">
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-silver"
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
                <option key={o.value} value={o.value} className="bg-charcoal text-ivory">
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-silver"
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
          className="space-y-3 rounded-2xl border border-line bg-charcoal p-5 shadow-card"
        >
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex animate-pulse items-center justify-between gap-4 border-b border-line pb-4 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 rounded-lg bg-obsidian-700" />
                <div className="space-y-2">
                  <div className="h-4 w-40 rounded bg-obsidian-700" />
                  <div className="h-3 w-24 rounded bg-obsidian-700" />
                </div>
              </div>
              <div className="hidden h-4 w-24 rounded bg-obsidian-700 sm:block" />
              <div className="hidden h-4 w-20 rounded bg-obsidian-700 md:block" />
              <div className="h-6 w-16 rounded-full bg-obsidian-700" />
            </div>
          ))}
          <span className="sr-only">Loading products...</span>
        </div>
      )}

      {/* API Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-red-500/40 bg-red-950/50 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 text-sm text-red-200">
            <TriangleAlert size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-ivory">Failed to load products</p>
              <p className="mt-1 text-red-200/90">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-gold-light"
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
          className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-charcoal px-6 py-14 text-center shadow-card"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/25 bg-obsidian text-gold">
            {hasActiveFilters ? <Package size={22} /> : <Inbox size={22} />}
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-ivory">
            {hasActiveFilters ? 'No matching products found' : 'No products in catalog yet'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-silver">
            {hasActiveFilters
              ? 'No products matched your search or filter criteria. Try adjusting or resetting the filters.'
              : 'Products saved in your MongoDB database will appear here once added.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full border border-gold/50 bg-obsidian px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-obsidian"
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
            className="hidden overflow-x-auto rounded-2xl border border-line bg-charcoal shadow-card lg:block"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-obsidian-900 text-xs font-semibold uppercase tracking-wider text-silver">
                  <th scope="col" className="px-5 py-3.5">Product</th>
                  <th scope="col" className="px-4 py-3.5">Category</th>
                  <th scope="col" className="px-4 py-3.5">Price Range</th>
                  <th scope="col" className="px-4 py-3.5">Total Stock</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((product) => {
                  const key = product._id || product.id || product.slug;
                  const priceLabel = getPriceRangeLabel(product.variants);
                  const totalStock = getTotalStock(product.variants);
                  const lowStock = hasLowStockVariant(product.variants);
                  const variantCount = Array.isArray(product.variants) ? product.variants.length : 0;

                  return (
                    <tr key={key} className="transition-colors hover:bg-charcoal-light/60">
                      <th scope="row" className="px-5 py-4 font-normal">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-obsidian">
                            <ProductImage
                              src={product.image || product.images?.[0] || ''}
                              alt={product.name || 'Product'}
                              category={product.category}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ivory">
                              {product.name || 'Unnamed Product'}
                            </p>
                            <p className="truncate text-xs text-silver">
                              {product.slug ? `/${product.slug}` : 'No slug'}
                            </p>
                          </div>
                        </div>
                      </th>
                      <td className="whitespace-nowrap px-4 py-4 text-silver">
                        {getCategoryName(product.category)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium tabular-nums text-ivory">
                        {priceLabel}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                        {totalStock === null ? (
                          <span className="text-silver">—</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-medium ${
                                lowStock ? 'text-amber-300' : 'text-ivory'
                              }`}
                            >
                              {totalStock} {totalStock === 1 ? 'unit' : 'units'}
                            </span>
                            {variantCount > 0 && (
                              <span className="text-xs text-silver">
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
                                ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                                : 'border-line bg-obsidian text-silver'
                            }`}
                          >
                            {product.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {product.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-gold-light">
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
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-obsidian px-3.5 py-1.5 text-xs font-semibold text-silver transition-colors hover:border-gold/60 hover:text-gold-light"
                          >
                            <Power size={13} />
                            <span>{product.isActive ? 'Deactivate' : 'Activate'}</span>
                          </button>
                          <Link
                            to={`/admin/products/${encodeURIComponent(key)}/edit`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-obsidian px-3.5 py-1.5 text-xs font-semibold text-ivory transition-colors hover:border-gold/60 hover:text-gold-light"
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteDialog(product)}
                            aria-label={`Delete ${product.name || 'product'}`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-obsidian px-3.5 py-1.5 text-xs font-semibold text-silver transition-colors hover:border-red-400/60 hover:text-red-300"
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
                  className="rounded-2xl border border-line bg-charcoal p-4 shadow-card"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-obsidian">
                      <ProductImage
                        src={product.image || product.images?.[0] || ''}
                        alt={product.name || 'Product'}
                        category={product.category}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ivory">
                        {product.name || 'Unnamed Product'}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-silver">
                        {getCategoryName(product.category)} · {product.slug ? `/${product.slug}` : 'No slug'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            product.isActive
                              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                              : 'border-line bg-obsidian text-silver'
                          }`}
                        >
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {product.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-gold-light">
                            <Star size={11} className="fill-current" />
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-sm">
                    <div>
                      <p className="text-xs text-silver">Price Range</p>
                      <p className="mt-0.5 font-medium tabular-nums text-ivory">{priceLabel}</p>
                    </div>
                    <div>
                      <p className="text-xs text-silver">Total Stock</p>
                      <p className={`mt-0.5 font-medium tabular-nums ${lowStock ? 'text-amber-300' : 'text-ivory'}`}>
                        {totalStock === null ? '—' : `${totalStock} ${totalStock === 1 ? 'unit' : 'units'}`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3">
                    <button
                      type="button"
                      onClick={() => handleOpenToggleDialog(product)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-line bg-obsidian px-3 py-2 text-xs font-semibold text-silver transition-colors hover:border-gold/60 hover:text-gold-light"
                    >
                      <Power size={13} />
                      <span>{product.isActive ? 'Deactivate' : 'Activate'}</span>
                    </button>
                    <Link
                      to={`/admin/products/${encodeURIComponent(key)}/edit`}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-line bg-obsidian px-3 py-2 text-xs font-semibold text-ivory transition-colors hover:border-gold/60 hover:text-gold-light"
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenDeleteDialog(product)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-line bg-obsidian px-3 py-2 text-xs font-semibold text-silver transition-colors hover:border-red-400/60 hover:text-red-300"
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
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-charcoal px-4 py-3.5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-silver sm:text-sm">
              <span className="tabular-nums">
                Page <strong className="text-ivory">{currentPage}</strong> of{' '}
                <strong className="text-ivory">{Math.max(1, totalPages)}</strong>
                <span className="mx-2 text-line">|</span>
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
                  className="min-h-[40px] appearance-none rounded-lg border border-line bg-obsidian py-1.5 pl-3 pr-8 text-xs text-ivory transition-colors focus:border-gold focus:outline-none"
                >
                  {LIMIT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-charcoal text-ivory">
                      {opt} / page
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-silver"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1 || loading}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-obsidian px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:border-gold/60 hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft size={15} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(Math.max(1, totalPages), p + 1))}
                disabled={currentPage >= totalPages || loading}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-obsidian px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:border-gold/60 hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-45"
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
