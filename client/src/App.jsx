import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import ProtectedRoute from './components/ProtectedRoute.jsx';
import OrgAdminRoute from './components/OrgAdminRoute.jsx';

import OrgStoreLayout from './pages/store/OrgStoreLayout.jsx';

import Home from './pages/Home.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderHistory from './pages/OrderHistory.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import ExchangeRequest from './pages/ExchangeRequest.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import About from './pages/About.jsx';
import CampaignPage from './pages/CampaignPage.jsx';
import Contact from './pages/Contact.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import RefundPolicy from './pages/RefundPolicy.jsx';
import CookiePolicy from './pages/CookiePolicy.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminProductForm from './pages/admin/AdminProductForm.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminExchanges from './pages/admin/AdminExchanges.jsx';
import AdminSections from './pages/admin/AdminSections.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';
import StorefrontSettings from './pages/admin/StorefrontSettings.jsx';
import AdminCampaigns from './pages/admin/AdminCampaigns.jsx';
import AdminContactMessages from './pages/admin/AdminContactMessages.jsx';

import DashboardLayout from './pages/dashboard/DashboardLayout.jsx';
import DashboardOverview from './pages/dashboard/DashboardOverview.jsx';
import DashboardSettings from './pages/dashboard/DashboardSettings.jsx';
import DashboardBilling from './pages/dashboard/DashboardBilling.jsx';
import DashboardExchanges from './pages/dashboard/DashboardExchanges.jsx';

// The storefront page tree — identical whether it's mounted at the site root (the
// "current" org for this deployment) or under /store/:orgSlug (an explicit preview of
// one org). Kept as a function so each mount gets its own set of route elements.
function storefrontRoutes() {
  return [
    <Route key="home" index element={<Home />} />,
    <Route key="products" path="products" element={<ProductsPage />} />,
    <Route key="category" path="category/:slug" element={<ProductsPage />} />,
    <Route key="product-detail" path="products/:id" element={<ProductDetail />} />,
    <Route key="cart" path="cart" element={<Cart />} />,
    <Route key="login" path="login" element={<Login />} />,
    <Route key="register" path="register" element={<Register />} />,
    <Route key="forgot-password" path="forgot-password" element={<ForgotPassword />} />,
    <Route key="about" path="about" element={<About />} />,
    <Route key="campaign" path="campaigns/:slug" element={<CampaignPage />} />,
    <Route key="contact" path="contact" element={<Contact />} />,
    <Route key="privacy" path="privacy-policy" element={<PrivacyPolicy />} />,
    <Route key="refund" path="refund-policy" element={<RefundPolicy />} />,
    <Route key="cookie" path="cookie-policy" element={<CookiePolicy />} />,
    <Route key="checkout" path="checkout" element={<Checkout />} />,
    <Route key="protected" element={<ProtectedRoute />}>
      <Route path="orders" element={<OrderHistory />} />
      <Route path="orders/:id" element={<OrderDetail />} />
      <Route path="orders/:orderId/exchange/:itemId" element={<ExchangeRequest />} />
      <Route path="dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardOverview />} />
        <Route path="settings" element={<DashboardSettings />} />
        <Route path="billing" element={<DashboardBilling />} />
        <Route path="exchanges" element={<DashboardExchanges />} />
      </Route>
    </Route>,
    <Route key="not-found" path="*" element={<NotFound />} />,
  ];
}

export default function App() {
  return (
    <>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<OrgStoreLayout />}>
          {storefrontRoutes()}
        </Route>
        <Route path="/store/:orgSlug" element={<OrgStoreLayout />}>
          {storefrontRoutes()}
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<OrgAdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="sections" element={<AdminSections />} />
            <Route path="storefront" element={<StorefrontSettings />} />
            <Route path="campaigns" element={<AdminCampaigns />} />
            <Route path="messages" element={<AdminContactMessages />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id/edit" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="exchanges" element={<AdminExchanges />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
