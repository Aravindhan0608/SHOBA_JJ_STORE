import { Route, Routes } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import Layout from './components/layout/Layout';
import AdminLayout from './components/admin/AdminLayout';
import { RedirectAuthenticatedAdmin, RequireAdminAuth } from './components/admin/AdminRouteGuards';
import Home from './pages/Home';
import Shop from './pages/Shop';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminProductFormPage from './pages/AdminProductFormPage';
import AdminProductEditPage from './pages/AdminProductEditPage';
import AdminSectionPlaceholder from './pages/AdminSectionPlaceholder';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route element={<RedirectAuthenticatedAdmin />}>
          <Route path="admin/login" element={<AdminLogin />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<RequireAdminAuth />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductFormPage />} />
          <Route path="products/:id/edit" element={<AdminProductEditPage />} />
          <Route
            path="messages"
            element={
              <AdminSectionPlaceholder
                title="Messages"
                description="Customer contact message review will be implemented in an upcoming step."
                icon={MessageSquare}
              />
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}
