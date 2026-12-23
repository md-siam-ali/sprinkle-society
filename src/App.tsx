import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { UIProvider } from './context/UIContext';
import { Layout } from './components/Layout';
import { RoleGuard } from './components/RoleGuard';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { SearchPage } from './pages/SearchPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SellerStorePage } from './pages/SellerStorePage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BecomeSellerPage } from './pages/BecomeSellerPage';
import {
  AboutPage,
  BlogListPage,
  BlogPostPage,
  ContactPage,
  FAQPage,
  NotFoundPage,
  PolicyPage,
  SizeGuidePage,
} from './pages/EditorialPages';

export function App() {
  return (
    <StoreProvider>
      <UIProvider>
        <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Public Storefront */}
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage mode="all" />} />
            <Route path="/category/:slug" element={<ShopPage mode="category" />} />
            <Route path="/collection/:slug" element={<ShopPage mode="collection" />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/store/:slug" element={<SellerStorePage />} />

            {/* Shopping & Orders */}
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
            <Route path="/track-order" element={<OrderTrackingPage />} />

            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Strict Role-Based Dashboards */}
            <Route
              path="/account"
              element={
                <RoleGuard allowedRole="customer">
                  <CustomerDashboardPage />
                </RoleGuard>
              }
            />
            <Route
              path="/seller"
              element={
                <RoleGuard allowedRole="seller">
                  <SellerDashboardPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin"
              element={
                <RoleGuard allowedRole="admin">
                  <AdminDashboardPage />
                </RoleGuard>
              }
            />

            {/* Editorial, Info & Policy Pages */}
            <Route path="/become-a-seller" element={<BecomeSellerPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/size-guide" element={<SizeGuidePage />} />
            <Route path="/shipping-returns" element={<PolicyPage type="shipping" />} />
            <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
            <Route path="/terms" element={<PolicyPage type="terms" />} />
            <Route path="/refund-policy" element={<PolicyPage type="refund" />} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        </BrowserRouter>
      </UIProvider>
    </StoreProvider>
  );
}

export default App;
