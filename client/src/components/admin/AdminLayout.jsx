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
        ? 'border-[#C9A244]/55 bg-[#C9A244]/10 text-[#8C6A1D] before:absolute before:bottom-2.5 before:left-1.5 before:top-2.5 before:w-[3px] before:rounded-full before:bg-[#C9A244]'
        : 'border-transparent text-[#5B564E] hover:border-[#EAE4D7] hover:bg-white hover:text-[#181613]'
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
            <span className="rounded-full border border-[#DDD5C4] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6B645A]">
              {badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-white text-[#181613]">
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#EAE4D7] bg-[#FAF8F3] p-5 lg:flex">
        <Link to="/admin" className="border-b border-[#EAE4D7] pb-5 leading-none">
          <span className="block font-display text-xl font-bold tracking-wide text-[#181613]">
            {siteConfig.name}
          </span>
          <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8C6A1D]">
            Admin Console
          </span>
        </Link>

        <div className="mt-6 flex flex-1 flex-col">{renderNavLinks()}</div>

        <div className="mt-6 border-t border-[#EAE4D7] pt-4">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-transparent px-3.5 py-2 text-sm text-[#5B564E] transition-colors hover:border-[#EAE4D7] hover:bg-white hover:text-[#181613]"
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
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-[#EAE4D7] bg-[#FAF8F3] p-5 shadow-[0_14px_34px_rgba(24,22,19,0.14)]">
            <div className="flex items-center justify-between border-b border-[#EAE4D7] pb-4">
              <div className="leading-none">
                <span className="block font-display text-lg font-bold tracking-wide text-[#181613]">
                  {siteConfig.name}
                </span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8C6A1D]">
                  Admin Console
                </span>
              </div>
              <button
                ref={closeMenuBtnRef}
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close admin menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[#181613] hover:bg-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 flex flex-1 flex-col overflow-y-auto">
              {renderNavLinks(() => setMobileNavOpen(false))}
            </div>

            <div className="mt-5 border-t border-[#EAE4D7] pt-4">
              <Link
                to="/"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#5B564E] hover:bg-white hover:text-[#181613]"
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
        <header className="sticky top-0 z-30 border-b border-[#EAE4D7] bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={openMenuBtnRef}
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open admin menu"
                aria-expanded={mobileNavOpen}
                aria-controls="admin-mobile-nav"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DDD5C4] bg-white text-[#181613] hover:border-[#C9A244] lg:hidden"
              >
                <Menu size={20} />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8C6A1D] lg:hidden">
                  Admin Console
                </p>
                <p className="truncate text-sm font-medium text-[#5B564E]">
                  Signed in as{' '}
                  <span className="font-semibold text-[#181613]">{admin?.email}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#C9A244]/85 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#85641A] transition-colors hover:border-[#C9A244] hover:bg-[#C9A244] hover:text-[#141311] disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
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
              className="mt-3 flex gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
            >
              <TriangleAlert size={16} className="mt-0.5 shrink-0 text-red-600" />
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
