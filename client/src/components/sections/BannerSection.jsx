import React from 'react';
import { Link } from 'react-router-dom';
import { useOrg } from '../../context/OrgContext.jsx';

export default function BannerSection({ content = {} }) {
  const { routeBase } = useOrg();
  const { text, ctaText, ctaLink } = content;
  if (!text) return null;

  return (
    <section className="rounded-2xl bg-brand-gradient-soft border border-brand-100 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm sm:text-base font-medium text-brand-800">{text}</p>
      {ctaText && (
        <Link
          to={ctaLink?.startsWith('/') ? `${routeBase}${ctaLink}` : ctaLink || '#'}
          className="text-sm font-semibold text-brand-700 hover:text-brand-900 hover:underline whitespace-nowrap"
        >
          {ctaText} &rarr;
        </Link>
      )}
    </section>
  );
}
