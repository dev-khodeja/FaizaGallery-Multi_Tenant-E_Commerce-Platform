import React from 'react';

// Store mark used throughout the FaizaGallery storefront and admin console.
export default function Logo({ dark = false, showText = true, iconClassName = '', textClassName = '', className = '' }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm ${iconClassName}`}
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 11.5L12 4l9 7.5M5.5 9.8V19a1 1 0 001 1h4v-6h3v6h4a1 1 0 001-1V9.8"
          />
        </svg>
      </span>
      {showText && (
        <span
          className={`font-display text-xl font-bold whitespace-nowrap ${dark ? 'text-white' : 'text-gray-900'} ${textClassName}`}
        >
          Faiza<span className="text-gradient">Gallery</span>
        </span>
      )}
    </span>
  );
}
