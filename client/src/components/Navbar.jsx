import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useOrg } from '../context/OrgContext.jsx';
import api, { asArray, getCached } from '../api/axios.js';
import StoreLogo from './StoreLogo.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalQty } = useCart();
  const { organization, apiBase, routeBase } = useOrg();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState(() => asArray(getCached(`${apiBase}/categories`)));
  const [scrolled, setScrolled] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [mobileCategoryOpen, setMobileCategoryOpen] = useState(false);
  const categoryMenuRef = useRef(null);

  const base = routeBase;
  const storefront = organization?.storefront || {};
  const navLinks = (storefront.navLinks?.length
    ? storefront.navLinks
    : [
        { label: 'Home', path: '/' },
        { label: 'About', path: '/about' },
        { label: 'Contact', path: '/contact' },
      ]
  ).map((link) => {
    const path = link.path?.startsWith('/') ? link.path : `/${link.path || ''}`;
    return { ...link, to: path === '/' ? base || '/' : `${base}${path}`, end: path === '/' };
  });

  useEffect(() => {
    if (!organization) return;
    api
      .get(`${apiBase}/categories`)
      .then(({ data }) => setCategories(asArray(data)))
      .catch(() => setCategories([]));
  }, [apiBase, organization]);

  useEffect(() => {
    if (!categoryMenuOpen) return;
    const onClickOutside = (e) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(e.target)) {
        setCategoryMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [categoryMenuOpen]);

  useEffect(() => {
    if (!menuOpen) setMobileCategoryOpen(false);
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`${base}/products?search=${encodeURIComponent(search)}`);
    setMenuOpen(false);
    setMobileCategoryOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate(base || '/');
    setMenuOpen(false);
    setMobileCategoryOpen(false);
  };

  const linkClass = ({ isActive }) =>
    `relative text-sm font-medium transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-brand-gradient after:transition-transform after:duration-300 hover:after:scale-x-100 ${
      isActive ? 'text-brand-700 after:scale-x-100' : 'text-gray-600 hover:text-brand-700'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border border-gray-300 bg-gray-200/95 backdrop-blur-xl transition-shadow ${scrolled ? 'shadow-md' : 'shadow-none border-transparent'}`}
    >
      {/* Top utility bar */}
      <div className="hidden sm:block bg-gray-900 text-gray-300 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between">
          {storefront.announcement && <p>{storefront.announcement}</p>}
          {organization?.contact?.phone && (
            <p className="flex items-center gap-4">
              <a href={`tel:${organization.contact.phone}`} className="hover:text-white transition-colors">
                Call: {organization.contact.phone}
              </a>
              {organization.contact.email && (
                <a href={`mailto:${organization.contact.email}`} className="hover:text-white transition-colors">
                  {organization.contact.email}
                </a>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to={base || '/'} className="shrink-0">
            <StoreLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            ))}

            {categories.length > 0 && (
              <div className="relative" ref={categoryMenuRef}>
                <button
                  type="button"
                  onClick={() => setCategoryMenuOpen((o) => !o)}
                  className={`flex items-center gap-1 text-sm font-medium transition-colors ${
                    categoryMenuOpen ? 'text-brand-700' : 'text-gray-600 hover:text-brand-700'
                  }`}
                >
                  Categories
                  <svg
                    className={`w-3.5 h-3.5 transition-transform ${categoryMenuOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {categoryMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        to={`${base}/category/${c.slug}`}
                        onClick={() => setCategoryMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm">
            <div className="relative w-full">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full border border-gray-300 rounded-full pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-shadow"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center rounded-full bg-brand-gradient text-white hover:opacity-90 transition-opacity"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to={`${base}/products`}
              className="hidden sm:inline-flex items-center gap-1.5 bg-brand-gradient hover:shadow-glow text-white text-sm font-semibold px-4 py-2 rounded-full shadow-sm hover:-translate-y-0.5 transition-all"
            >
              Order Now
            </Link>

            <Link to={`${base}/cart`} className="relative p-2 text-gray-700 hover:text-brand-700 transition-colors" aria-label="Cart">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 3h2l.4 2M7 13h10l3.6-8H5.4M7 13L5.4 5M7 13l-2.2 4.4A1 1 0 005.7 19H17M9 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" />
              </svg>
              {totalQty > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-gradient text-white text-[10px] font-semibold rounded-full h-5 w-5 flex items-center justify-center ring-2 ring-white">
                  {totalQty}
                </span>
              )}
            </Link>

            {user && user.role === 'customer' ? (
              <div className="hidden sm:flex items-center gap-3 text-sm">
                <Link to={`${base}/orders`} className="text-gray-700 hover:text-brand-700 transition-colors">
                  My Orders
                </Link>
                <Link
                  to={`${base}/dashboard`}
                  className="flex items-center gap-1.5 text-gray-700 hover:text-brand-700 font-medium transition-colors"
                >
                  <span className="h-7 w-7 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                  {user.name.split(' ')[0]}
                </Link>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-600 transition-colors" aria-label="Logout">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 16l4-4m0 0l-4-4m4 4H7m6 5v1a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h5a2 2 0 012 2v1" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-3 text-sm">
                <Link to={`${base}/login`} className="text-gray-700 hover:text-brand-700 font-medium transition-colors">
                  Login
                </Link>
                <Link
                  to={`${base}/register`}
                  className="bg-gray-900 hover:bg-black text-white px-3.5 py-2 rounded-full font-medium transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <button
              className="lg:hidden text-gray-600 p-2"
              onClick={() => {
                setMenuOpen((open) => {
                  if (open) setMobileCategoryOpen(false);
                  return !open;
                });
              }}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden pb-5 space-y-4 border-t pt-4 animate-in fade-in">
            <form onSubmit={handleSearch} className="flex">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full border border-gray-300 rounded-l-full pl-4 pr-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <button type="submit" className="bg-brand-gradient text-white px-4 rounded-r-full text-sm font-medium">
                Go
              </button>
            </form>

            <Link
              to={`${base}/products`}
              onClick={() => setMenuOpen(false)}
              className="block text-center bg-brand-gradient text-white text-sm font-semibold py-2.5 rounded-full"
            >
              Order Now
            </Link>

            <div className="flex flex-col gap-3 text-sm">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            {categories.length > 0 && (
              <div className="border-t pt-3 text-sm">
                <button
                  type="button"
                  aria-expanded={mobileCategoryOpen}
                  aria-controls="mobile-category-menu"
                  onClick={() => setMobileCategoryOpen((open) => !open)}
                  className="flex w-full items-center justify-between py-1 text-left font-medium text-gray-700 hover:text-brand-700"
                >
                  Categories
                  <svg
                    className={`h-4 w-4 transition-transform ${mobileCategoryOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {mobileCategoryOpen && (
                  <div id="mobile-category-menu" className="mt-2 flex flex-col gap-2 border-l-2 border-brand-100 pl-3">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        to={`${base}/category/${c.slug}`}
                        onClick={() => {
                          setMobileCategoryOpen(false);
                          setMenuOpen(false);
                        }}
                        className="text-gray-600 hover:text-brand-700"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2 text-sm border-t pt-3">
              {user && user.role === 'customer' ? (
                <>
                  <Link to={`${base}/orders`} onClick={() => setMenuOpen(false)}>My Orders</Link>
                  <Link to={`${base}/dashboard`} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                  <button onClick={handleLogout} className="text-left text-red-600">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to={`${base}/login`} onClick={() => setMenuOpen(false)}>Login</Link>
                  <Link to={`${base}/register`} onClick={() => setMenuOpen(false)}>Sign Up</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
