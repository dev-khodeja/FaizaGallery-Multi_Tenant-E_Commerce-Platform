import React from 'react';

export function ProductGridSkeleton({ count = 8, heading }) {
  return (
    <section aria-busy="true">
      {heading && <h2 className="text-2xl font-display font-bold text-gray-900 mb-6">{heading}</h2>}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[3/4] rounded-xl bg-gray-200" />
            <div className="mt-3 h-4 w-3/4 rounded bg-gray-200" />
            <div className="mt-2 h-4 w-1/3 rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoryGridSkeleton({ count = 5 }) {
  return (
    <section aria-busy="true">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="animate-pulse aspect-square rounded-xl bg-gray-200" />
        ))}
      </div>
    </section>
  );
}

export function HomeSkeleton() {
  return (
    <div className="space-y-14">
      <div className="animate-pulse h-64 sm:h-96 rounded-2xl bg-gray-200" />
      <CategoryGridSkeleton />
      <ProductGridSkeleton heading="New Arrivals" />
    </div>
  );
}
