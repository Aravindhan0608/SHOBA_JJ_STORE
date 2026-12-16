import { Loader2 } from 'lucide-react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import Container from '../common/Container';

function AdminSessionLoading() {
  return (
    <section className="section-pad flex min-h-[60vh] items-center">
      <Container>
        <div
          role="status"
          aria-live="polite"
          className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-gold/25 bg-charcoal p-8 text-center shadow-card sm:p-10"
        >
          <Loader2 size={28} className="animate-spin text-gold" />
          <p className="mt-4 text-sm font-medium text-silver">Verifying admin session...</p>
        </div>
      </Container>
    </section>
  );
}

export function RequireAdminAuth() {
  const { isAuthenticated, loading } = useAdminAuth();

  if (loading) return <AdminSessionLoading />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}

export function RedirectAuthenticatedAdmin() {
  const { isAuthenticated, loading } = useAdminAuth();

  if (loading) return <AdminSessionLoading />;
  if (isAuthenticated) return <Navigate to="/admin" replace />;
  return <Outlet />;
}
