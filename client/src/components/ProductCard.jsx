import React from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../utils/getImageUrl.js';
import { useOrg } from '../context/OrgContext.jsx';
import Rating from './Rating.jsx';

export default function ProductCard({ product }) {
  const { routeBase } = useOrg();

  return (
    <Link
      to={`${routeBase}/products/${product._id}`}
      className="group bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col border border-gray-100"
    >
      <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
        <img
          src={getImageUrl(product.images?.[0])}
          alt={product.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 group-hover:text-brand-700 transition-colors">
          {product.name}
        </h3>
        <Rating value={product.rating} numReviews={product.numReviews} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-gradient font-bold">৳{product.price.toLocaleString()}</span>
          {product.stock === 0 && <span className="text-xs text-red-500 font-medium">Out of stock</span>}
        </div>
      </div>
    </Link>
  );
}
