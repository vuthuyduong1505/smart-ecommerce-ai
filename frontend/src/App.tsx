import React from 'react';
import { AiAdvisorWidget } from './components/ai/AiAdvisorWidget';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { CompareProvider } from './contexts/CompareContext';
import { Layout } from './components/layout/Layout';
import { AccountLayout } from './components/layout/AccountLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { HomePage } from './pages/HomePage/HomePage';
import { ProductListPage } from './pages/ProductListPage/ProductListPage';
import { ProductDetailPage } from './pages/ProductDetailPage/ProductDetailPage';
import { LoginPage } from './pages/Auth/LoginPage';
import { RegisterPage } from './pages/Auth/RegisterPage';
import { AccountOverviewPage } from './pages/Account/AccountOverviewPage';
import { AccountPage } from './pages/Account/AccountPage';
import { AccountAddressesPage } from './pages/Account/AccountAddressesPage';
import { AccountNotificationsPage } from './pages/Account/AccountNotificationsPage';
import { WishlistPage } from './pages/Account/WishlistPage';
import { AccountReviewsPage } from './pages/Account/AccountReviewsPage';
import { AdminDashboardPage } from './pages/Admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/Admin/AdminProductsPage';
import { AdminCategoriesPage } from './pages/Admin/AdminCategoriesPage';
import { AdminBrandsPage } from './pages/Admin/AdminBrandsPage';
import { AdminQuestionsPage } from './pages/Admin/AdminQuestionsPage';
import { AdminUsersPage } from './pages/Admin/AdminUsersPage';
import { AdminOrdersPage } from './pages/Admin/AdminOrdersPage';
import { AdminReviewsPage } from './pages/Admin/AdminReviewsPage';
import { CartPage } from './pages/Cart/CartPage';
import { CheckoutPage } from './pages/Checkout/CheckoutPage';
import { OrderListPage } from './pages/Order/OrderListPage';
import { OrderDetailPage } from './pages/Order/OrderDetailPage';
import { TrackOrderPage } from './pages/Order/TrackOrderPage';
import { ComparePage } from './pages/Compare/ComparePage';
import { SupportPage } from './pages/Support/SupportPage';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminRoute } from './components/auth/AdminRoute';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <CompareProvider>
              <Routes>
                {/* Storefront & Customer Routes */}
                <Route path="/" element={<Layout />}>
                  {/* Public routes */}
                  <Route index element={<HomePage />} />
                  <Route path="products" element={<ProductListPage />} />
                  <Route path="products/:slug" element={<ProductDetailPage />} />
                  <Route path="compare" element={<ComparePage />} />
                  <Route path="track-order" element={<TrackOrderPage />} />
                  <Route path="support" element={<SupportPage />} />

                  {/* Auth routes */}
                  <Route path="login" element={<LoginPage />} />
                  <Route path="register" element={<RegisterPage />} />
                  <Route path="forbidden" element={<ForbiddenPage />} />

                  {/* Authenticated user routes */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="cart" element={<CartPage />} />
                    <Route path="checkout" element={<CheckoutPage />} />
                    <Route path="orders" element={<OrderListPage />} />
                    <Route path="orders/:id" element={<OrderDetailPage />} />

                    <Route path="account" element={<AccountLayout />}>
                      <Route index element={<AccountOverviewPage />} />
                      <Route path="profile" element={<AccountPage />} />
                      <Route path="orders" element={<OrderListPage />} />
                      <Route path="orders/:id" element={<OrderDetailPage />} />
                      <Route path="wishlist" element={<WishlistPage />} />
                      <Route path="addresses" element={<AccountAddressesPage />} />
                      <Route path="reviews" element={<AccountReviewsPage />} />
                      <Route path="notifications" element={<AccountNotificationsPage />} />
                    </Route>
                  </Route>

                  {/* 404 Fallback */}
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Admin Portal Routes (Separate AdminLayout) */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route path="categories" element={<AdminCategoriesPage />} />
                    <Route path="brands" element={<AdminBrandsPage />} />
                    <Route path="orders" element={<AdminOrdersPage />} />
                    <Route path="reviews" element={<AdminReviewsPage />} />
                    <Route path="questions" element={<AdminQuestionsPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                  </Route>
                </Route>
              </Routes>
              <AiAdvisorWidget />
            </CompareProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
