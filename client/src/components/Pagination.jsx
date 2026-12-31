import React from 'react';

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`h-8 w-8 rounded-md text-sm ${
            p === page ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
