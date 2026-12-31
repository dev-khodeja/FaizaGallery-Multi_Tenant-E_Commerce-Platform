import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useOrg } from '../../context/OrgContext.jsx';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { routeBase } = useOrg();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const base = routeBase;

  const LINKS = [
    {
      to: `${base}/dashboard`,
      label: 'Overview',
      end: true,
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 12l2-2m0 0l7-7 7 7m-9-2v10a1 1 0 001 1h3m6-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      ),
    },
    {
      to: `${base}/dashboard/settings`,
      label: 'Settings',
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      ),
    },
    {
      to: `${base}/dashboard/billing`,
      label: 'Billing',
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-9-9.75h18a1.5 1.5 0 011.5 1.5v9a1.5 1.5 0 01-1.5 1.5h-18a1.5 1.5 0 01-1.5-1.5v-9a1.5 1.5 0 011.5-1.5z" />
      ),
    },
    {
      to: `${base}/orders`,
      label: 'My Orders',
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 2.25L18 2.25M6 4.5h12l-.75 15a1.5 1.5 0 01-1.5 1.35H8.25a1.5 1.5 0 01-1.5-1.35L6 4.5z" />
      ),
    },
    {
      to: `${base}/dashboard/exchanges`,
      label: 'Exchanges & Refunds',
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 3l4 4-4 4M20 7H9a5 5 0 000 10h2m-3 4l-4-4 4-4m-4 4h11a5 5 0 000-10h-2" />
      ),
    },
  ];

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await logout();
    navigate(base || '/');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close account menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-gray-950/60 lg:hidden"
        />
      )}

      <aside
        id="customer-dashboard-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto bg-gray-950 p-5 text-gray-300 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:max-w-none lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <Link to={base || '/'} className="font-display text-lg font-bold text-white">
            My Account
          </Link>
          <button
            type="button"
            aria-label="Close account menu"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-gradient text-lg font-bold text-white">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <p className="mt-3 truncate text-sm font-semibold text-white">{user?.name}</p>
          <p className="truncate text-xs text-gray-500">{user?.email}</p>
        </div>

        <nav className="flex-1 space-y-1">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-brand-gradient text-white shadow-sm' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`
                }
                onClick={() => setSidebarOpen(false)}
              >
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {link.icon}
                </svg>
                <span>{link.label}</span>
              </NavLink>
            ))}
        </nav>

        <div className="border-t border-white/10 pt-4">
          <Link
            to={base || '/'}
            onClick={() => setSidebarOpen(false)}
            className="mb-4 block text-sm text-gray-400 hover:text-white"
          >
            Back to store
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-red-400"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 16l4-4m0 0l-4-4m4 4H7m6 5v1a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h5a2 2 0 012 2v1" />
            </svg>
            Log out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-16 z-30 flex items-center gap-3 border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            aria-label="Open account menu"
            aria-controls="customer-dashboard-sidebar"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-semibold text-gray-800">My Account</span>
        </header>

        <main className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
