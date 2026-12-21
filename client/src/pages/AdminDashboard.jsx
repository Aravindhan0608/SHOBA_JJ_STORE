import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Inbox,
  MessageSquare,
  Package,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react';
import { fetchDashboardStats } from '../services/adminDashboardService';

const STAT_CARDS = [
  {
    key: 'totalProducts',
    label: 'Total Products',
    icon: Package,
    hint: () => 'All catalog products (active & inactive)',
  },
  {
    key: 'lowStockProducts',
    label: 'Low-Stock Products',
    icon: AlertTriangle,
    hint: (threshold) => `Products with any variant at <= ${threshold} units`,
  },
];

const UPCOMING_SECTIONS = [
  {
    to: '/admin/products',
    title: 'Products',
    description: 'Catalog management, weight variants, and fixed pricing.',
    icon: Package,
    badge: null,
  },
  {
    to: '/admin/messages',
    title: 'Messages',
    description: 'Customer enquiries submitted through the Contact page.',
    icon: MessageSquare,
    badge: 'Placeholder',
  },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [threshold, setThreshold] = useState(5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  const loadStats = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError('');

    try {
      const data = await fetchDashboardStats(controller.signal);
      if (data?.success && data?.stats) {
        setStats(data.stats);
        if (typeof data.lowStockThreshold === 'number') {
          setThreshold(data.lowStockThreshold);
        }
      } else {
        setStats(null);
        setError('Unexpected response while loading dashboard statistics.');
      }
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      setStats(null);
      const message = err.response
        ? err.response.data?.message || 'Could not load dashboard statistics.'
        : 'Unable to reach the server to load dashboard statistics.';
      setError(message);
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadStats();
    return () => abortRef.current?.abort();
  }, [loadStats]);

  const isEmpty =
    stats &&
    stats.totalProducts === 0 &&
    stats.lowStockProducts === 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow !text-[#8C6A1D]">Overview</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold !text-[#181613] sm:text-4xl">Admin Dashboard</h1>
          <p className="mt-1.5 text-sm text-[#5B564E]">
            Live catalog overview from your MongoDB database.
          </p>
        </div>

        <button
          type="button"
          onClick={loadStats}
          disabled={loading}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-full border border-[#DDD5C4] bg-white px-5 py-2.5 text-sm font-medium text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {STAT_CARDS.map((card) => (
            <div
              key={card.key}
              className="animate-pulse rounded-2xl border border-[#EAE4D7] bg-white p-5 shadow-[0_2px_12px_rgba(24,22,19,0.04)]"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-28 rounded bg-[#EAE4D7]" />
                <div className="h-10 w-10 rounded-xl bg-[#EAE4D7]" />
              </div>
              <div className="mt-4 h-9 w-16 rounded bg-[#EAE4D7]" />
              <div className="mt-3 h-3 w-40 rounded bg-[#FAF8F3]" />
            </div>
          ))}
          <span className="sr-only">Loading dashboard statistics...</span>
        </div>
      )}

      {/* Error State (never shows misleading 0 values) */}
      {!loading && error && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 text-sm text-red-800">
            <TriangleAlert size={20} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold text-[#181613]">Failed to load dashboard statistics</p>
              <p className="mt-1 text-red-700">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadStats}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#C9A244] px-6 py-2.5 text-sm font-semibold text-[#141311] transition-colors hover:bg-[#B89135]"
          >
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Loaded Statistics */}
      {!loading && !error && stats && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {STAT_CARDS.map(({ key, label, icon: Icon, hint }) => (
              <article
                key={key}
                className="rounded-2xl border border-[#EAE4D7] bg-white p-6 shadow-[0_2px_12px_rgba(24,22,19,0.04)] transition-colors hover:border-[#C9A244]/55"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#5B564E]">{label}</p>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2D6B8] bg-[#FAF8F3] text-[#8C6A1D]">
                    <Icon size={18} strokeWidth={1.7} />
                  </span>
                </div>
                <p className="mt-4 font-display text-4xl font-semibold tabular-nums text-[#181613]">
                  {stats[key]}
                </p>
                <p className="mt-2 text-xs text-[#6B645A]">{hint(threshold)}</p>
              </article>
            ))}
          </div>

          {isEmpty && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] p-5 text-sm text-[#5B564E]"
            >
              <Inbox size={20} className="mt-0.5 shrink-0 text-[#8C6A1D]" />
              <div>
                <p className="font-semibold text-[#181613]">Your store database has no records yet</p>
                <p className="mt-1">
                  All live metrics are currently 0. Counts will update automatically once products are added.
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Placeholder Sections Overview */}
      <section aria-labelledby="admin-modules-heading" className="space-y-4">
        <h2 id="admin-modules-heading" className="font-display text-xl font-semibold !text-[#181613]">
          Management Modules
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {UPCOMING_SECTIONS.map(({ to, title, description, icon: Icon, badge }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col justify-between rounded-2xl border border-[#EAE4D7] bg-white p-6 shadow-[0_2px_12px_rgba(24,22,19,0.04)] transition-colors hover:border-[#C9A244]/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D6B8] bg-[#FAF8F3] text-[#8C6A1D]">
                    <Icon size={18} strokeWidth={1.7} />
                  </span>
                  {badge && (
                    <span className="rounded-full border border-[#DDD5C4] bg-[#FAF8F3] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6B645A]">
                      {badge}
                    </span>
                  )}
                </div>
                <h3 className="mt-4 font-sans text-base font-semibold !text-[#181613]">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5B564E]">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
