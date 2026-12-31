import React from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import { OrgProvider, useOrg } from '../../context/OrgContext.jsx';
import { CartProvider } from '../../context/CartContext.jsx';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import ScrollToTop from '../../components/ScrollToTop.jsx';

function StoreNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center gap-3">
      <p className="text-6xl">🛍️</p>
      <h1 className="text-2xl font-display font-bold text-gray-900">Store not found</h1>
      <p className="text-gray-500 max-w-sm">
        This storefront doesn't exist or is currently unavailable.
      </p>
      <Link to="/" className="text-brand-600 hover:underline text-sm mt-2">
        Back to home
      </Link>
    </div>
  );
}

function ServerLoadingIndicator() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center gap-2 bg-white/95 px-4 py-2 text-xs text-gray-500 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] backdrop-blur">
      <span className="h-3 w-3 animate-spin rounded-full border-2 border-gray-200 border-t-brand-600" />
      Loading store data...
    </div>
  );
}

function OrgStoreShell() {
  const { loading, notFound, serverUnavailable, orgSlug } = useOrg();

  if (notFound) return <StoreNotFound />;

  return (
    <CartProvider orgSlug={orgSlug}>
      <div className="min-h-screen flex flex-col">
        <ScrollToTop />
        <Navbar />
        <main className="flex-1 min-h-[70vh]">
          <Outlet />
        </main>
        <Footer />
        {loading && <ServerLoadingIndicator />}
        {serverUnavailable && <ServerLoadingIndicator />}
      </div>
    </CartProvider>
  );
}

// previewSlug is present only when browsing the optional /store/:orgSlug preview path;
// otherwise this resolves whichever org is "current" for this deployment.
export default function OrgStoreLayout() {
  const { orgSlug: previewSlug } = useParams();
  return (
    <OrgProvider previewSlug={previewSlug}>
      <OrgStoreShell />
    </OrgProvider>
  );
}
