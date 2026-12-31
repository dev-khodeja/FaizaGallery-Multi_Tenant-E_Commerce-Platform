import React from 'react';
import { Link } from 'react-router-dom';
import { useOrg } from '../context/OrgContext.jsx';
import StoreLogo from './StoreLogo.jsx';

const DEFAULT_FACEBOOK = 'https://www.facebook.com/profile.php?id=100064757197254';

const SOCIAL_ICONS = [
  {
    key: 'facebook',
    label: 'Facebook',
    path: 'M22 12a10 10 0 10-11.5 9.9v-7H7.9V12h2.6V9.8c0-2.6 1.5-4 3.9-4 1.1 0 2.3.2 2.3.2v2.5h-1.3c-1.3 0-1.7.8-1.7 1.6V12h2.9l-.5 2.9h-2.4v7A10 10 0 0022 12z',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    path: 'M12 2c2.7 0 3.1 0 4.1.1 1.1 0 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.9.9 1.4.2.4.4 1.1.4 2.2.1 1 .1 1.4.1 4.1s0 3.1-.1 4.1c0 1.1-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.9.7-1.4.9-.4.2-1.1.4-2.2.4-1 .1-1.4.1-4.1.1s-3.1 0-4.1-.1c-1.1 0-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.9-.9-1.4-.2-.4-.4-1.1-.4-2.2C2 15.1 2 14.7 2 12s0-3.1.1-4.1c0-1.1.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.9-.7 1.4-.9.4-.2 1.1-.4 2.2-.4C7.9 2 8.3 2 12 2zm0 5a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zm5.2-8.4a1.2 1.2 0 100-2.4 1.2 1.2 0 000 2.4z',
  },
  {
    key: 'twitter',
    label: 'X (Twitter)',
    path: 'M22 5.9c-.7.3-1.5.6-2.3.7.8-.5 1.5-1.3 1.8-2.3-.8.5-1.7.8-2.6 1a4.1 4.1 0 00-7 3.7A11.6 11.6 0 013 4.9a4.1 4.1 0 001.3 5.5c-.7 0-1.3-.2-1.9-.5v.1a4.1 4.1 0 003.3 4 4.2 4.2 0 01-1.9.1 4.1 4.1 0 003.8 2.9A8.3 8.3 0 012 18.6a11.7 11.7 0 006.3 1.8c7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.1z',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    path: 'M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 00.5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 002.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 002.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z',
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    path: 'M19.6 6.7a5 5 0 01-3.9-4.4V2h-3.4v13.6a2.9 2.9 0 11-2.9-2.9c.3 0 .6 0 .8.1V9.4a6.3 6.3 0 00-.8-.1 6.3 6.3 0 106.3 6.3V9a8.4 8.4 0 004.9 1.6V7.2a5 5 0 01-1-.5z',
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    path: 'M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.5.1-.6l.4-.5.3-.5a.6.6 0 000-.5c-.1-.1-.7-1.7-.9-2.300s-.5-.5-.7-.5h-.6a1.1 1.1 0 00-.8.4 3.400 3.400 0 00-1 2.500 5.900 5.900 0 001.200 3.100 13.500 13.500 0 005.200 4.600c1.900.8 2.700.9 3.600.7a3 3 0 002-1.400 2.500 2.500 0 00.2-1.400c-.1-.1-.3-.2-.6-.3zM12 21.800a9.800 9.800 0 01-5-1.400l-.4-.2-3.700 1 1-3.600-.2-.4A9.800 9.800 0 1112 21.800zM12 0A11.900 11.900 0 001.700 17.800L0 24l6.300-1.600A11.900 11.900 0 1012 0z',
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    path: 'M20.4 20.5h-3.600v-5.600c0-1.300 0-3-1.900-3s-2.100 1.400-2.100 2.900v5.700H9.300V9h3.400v1.600c.5-.9 1.600-1.900 3.400-1.900 3.600 0 4.300 2.400 4.300 5.500v6.300zM5.300 7.400a2.100 2.100 0 110-4.100 2.100 2.100 0 010 4.100zM7.100 20.500H3.500V9h3.600v11.500zM22.200 0H1.800C.8 0 0 .8 0 1.700v20.600c0 .9.8 1.700 1.800 1.700h20.400c1 0 1.800-.8 1.800-1.700V1.700C24 .8 23.200 0 22.200 0z',
  },
];

// Only real http(s) links are used, so a bad value can never become a script link
const safeUrl = (value) => (typeof value === 'string' && /^https?:\/\//i.test(value.trim()) ? value.trim() : '');

export default function Footer() {
  const { organization, routeBase } = useOrg();
  const base = routeBase;
  const storefront = organization?.storefront || {};
  const socialLinks = storefront.socialLinks || {};
  const socials = SOCIAL_ICONS.map((s) => ({
    ...s,
    href: safeUrl(s.key === 'facebook' ? socialLinks.facebook ?? DEFAULT_FACEBOOK : socialLinks[s.key]),
  })).filter((s) => s.href);
  const footerLinks = (storefront.footerLinks?.length
    ? storefront.footerLinks
    : [
        { label: 'Shop', path: '/products' },
        { label: 'Track Order', path: '/orders' },
        { label: 'Privacy Policy', path: '/privacy-policy' },
        { label: 'Refund Policy', path: '/refund-policy' },
        { label: 'Cookie Policy', path: '/cookie-policy' },
      ]
  ).map((link) => {
    const path = link.path?.startsWith('/') ? link.path : `/${link.path || ''}`;
    return { ...link, to: path === '/' ? base || '/' : `${base}${path}` };
  });

  return (
    <footer className="bg-gray-900 text-gray-300 mt-16 relative overflow-hidden">
      <div className="h-1 bg-brand-gradient" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
        <div>
          <Link to={base || '/'} className="mb-4 inline-flex">
            <StoreLogo dark />
          </Link>
          <p className="text-sm text-gray-400 leading-relaxed">
            {storefront.footerDescription || organization?.tagline || 'Quality products, delivered to your door with easy checkout and hassle-free exchanges.'}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-5">
            {socials.map((s) => (
              <a
                key={s.key}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-800 text-gray-300 hover:bg-brand-gradient hover:text-white transition-all hover:-translate-y-0.5"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-white font-display font-semibold mb-4">Links</h3>
          <ul className="space-y-2.5 text-sm">
            {footerLinks.map((l, index) => (
              <li key={`${l.to}-${index}`}>
                <Link to={l.to} className="hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-white font-display font-semibold mb-4">Get in Touch</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            {organization?.contact?.address && (
              <li className="flex items-start gap-2.5">
                <svg className="w-4 h-4 mt-0.5 shrink-0 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {organization.contact.address}
              </li>
            )}
            {organization?.contact?.phone && (
              <li className="flex items-center gap-2.5">
                <svg className="w-4 h-4 shrink-0 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 5a2 2 0 012-2h2.28a1 1 0 01.95.68l1.1 3.3a1 1 0 01-.27 1.05l-1.4 1.4a12 12 0 006.36 6.36l1.4-1.4a1 1 0 011.05-.27l3.3 1.1a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.16 21 3 14.84 3 7V6z" />
                </svg>
                <a href={`tel:${organization.contact.phone}`} className="hover:text-white transition-colors">{organization.contact.phone}</a>
              </li>
            )}
            {organization?.contact?.email && (
              <li className="flex items-center gap-2.5">
                <svg className="w-4 h-4 shrink-0 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href={`mailto:${organization.contact.email}`} className="hover:text-white transition-colors">{organization.contact.email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} {organization?.name}. {storefront.copyrightText || 'All rights reserved.'}</p>
        </div>
      </div>
    </footer>
  );
}
