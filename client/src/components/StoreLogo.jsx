import React from 'react';
import { useOrg } from '../context/OrgContext.jsx';
import { getImageUrl } from '../utils/getImageUrl.js';

// Org-driven mark — used on every /store/:orgSlug page, so each tenant's storefront
// shows its own name/logo instead of the platform brand.
export default function StoreLogo({ dark = false, className = '' }) {
  const { organization } = useOrg();
  if (!organization) return null;

  return (
    <span className={`flex items-center gap-2 ${className}`}>
      {organization.logoUrl ? (
        <img
          src={getImageUrl(organization.logoUrl)}
          alt={organization.name}
          className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-sm"
        />
      ) : (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white font-display font-bold shadow-sm">
          {organization.name?.[0]?.toUpperCase()}
        </span>
      )}
      <span className={`font-display text-xl font-bold whitespace-nowrap truncate max-w-[12rem] ${dark ? 'text-white' : 'text-gray-900'}`}>
        {organization.name}
      </span>
    </span>
  );
}
