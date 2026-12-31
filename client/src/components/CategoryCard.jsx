import React from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../utils/getImageUrl.js';
import { useOrg } from '../context/OrgContext.jsx';

export default function CategoryCard({ category }) {
  const { routeBase } = useOrg();

  return (
    <Link
      to={`${routeBase}/category/${category.slug}`}
      className="relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow group h-40"
    >
      <img
        src={getImageUrl(category.image)}
        alt={category.name}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent group-hover:from-brand-900/80 transition-colors duration-300 flex items-end p-4">
        <span className="text-white font-semibold font-display translate-y-0 group-hover:-translate-y-0.5 transition-transform">
          {category.name}
        </span>
      </div>
    </Link>
  );
}
