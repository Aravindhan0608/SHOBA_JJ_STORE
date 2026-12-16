import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  TriangleAlert,
  X,
} from 'lucide-react';
import siteConfig from '../../data/siteConfig';
import { useAdminAuth } from '../../context/AdminAuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare, badge: 'Soon' },
];

export default function AdminLayout() {
  const { admin, loggingOut, logout } = useAdminAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const openMenuBtnRef = useRef(null);
  const closeMenuBtnRef = useRef(null);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false);
        openMenuBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeMenuBtnRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileNavOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLogoutError('');

    try {
      const completed = await logout();
      if (completed) {
        navigate('/admin/login', { replace: true });
      }
    } catch (err) {
      const message = err.response
        ? err.response.data?.message || 'Could not sign out right now. Please try again.'
        : 'Unable to reach the server to sign out. Please try again.';
      setLogoutError(message);
    }
  };

  const navLinkCls = ({ isActive }) =>
    `relative flex min-h-[46px] items-center justify-between gap-3 rounded-xl border pl-4 pr-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'border-gold/45 bg-gold/10 text-gold-light before:absolute before:bottom-2.5 before:left-1.5 before:top-2.5 before:w-[3px] before:rounded-full before:bg-gold'
        : 'border-transparent text-silver hover:border-line hover:bg-charcoal-light hover:text-ivory'
    }`;

  const renderNavLinks = (onItemClick) => (
    <nav aria-label="Admin navigation" className="flex flex-1 flex-col gap-1.5">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink key={to} to={to} end={end} onClick={onItemClick} className={navLinkCls}>
          <span className="flex items-center gap-3">
            <Icon size={18} strokeWidth={1.7} />
            <span>{label}</span>
          </span>
          {badge && (
            <span className="rounded-full border border-line bg-obsidian px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-silver">
              {badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-obsidian text-ivory">
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-obsidian-900 p-5 lg:flex">
        <Link to="/admin" className="border-b border-line pb-5 leading-none">
          <span className="block font-display text-xl font-bold tracking-wide text-ivory">
            {siteConfig.name}
          </span>
          <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light">
            Admin Console
          </span>
        </Link>

        <div className="mt-6 flex flex-1 flex-col">{renderNavLinks()}</div>

        <div className="mt-6 border-t border-line pt-4">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-transparent px-3.5 py-2 text-sm text-silver transition-colors hover:border-line hover:bg-charcoal-light hover:text-ivory"
          >
            <ExternalLink size={16} />
            <span>View Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Mobile collapsible navigation drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
          id="admin-mobile-nav"
        >
          <div
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-black/75"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-line bg-obsidian-900 p-5 shadow-lift">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div className="leading-none">
                <span className="block font-display text-lg font-bold tracking-wide text-ivory">
                  {siteConfig.name}
                </span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
                  Admin Console
                </span>
              </div>
              <button
                ref={closeMenuBtnRef}
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close admin menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-ivory hover:bg-charcoal-light"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 flex flex-1 flex-col overflow-y-auto">
              {renderNavLinks(() => setMobileNavOpen(false))}
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <Link
                to="/"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-silver hover:bg-charcoal-light hover:text-ivory"
              >
                <ExternalLink size={16} />
                <span>View Storefront</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main admin workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-obsidian-900/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={openMenuBtnRef}
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open admin menu"
                aria-expanded={mobileNavOpen}
                aria-controls="admin-mobile-nav"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-charcoal text-ivory hover:border-gold/50 lg:hidden"
              >
                <Menu size={20} />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light lg:hidden">
                  Admin Console
                </p>
                <p className="truncate text-sm font-medium text-silver">
                  Signed in as{' '}
                  <span className="font-semibold text-ivory">{admin?.email}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-gold/40 bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
            >
              {loggingOut ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Signing out...</span>
                </>
              ) : (
                <>
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </>
              )}
            </button>
          </div>

          {logoutError && (
            <div
              role="alert"
              className="mt-3 flex gap-2.5 rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-2.5 text-xs text-red-200"
            >
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              <span>{logoutError}</span>
            </div>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
