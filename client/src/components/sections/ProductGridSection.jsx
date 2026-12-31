import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { asArray } from '../../api/axios.js';
import { useOrg } from '../../context/OrgContext.jsx';
import useStoreData from '../../hooks/useStoreData.js';
import ProductCard from '../ProductCard.jsx';
import { ProductGridSkeleton } from '../Skeletons.jsx';

export default function ProductGridSection({ content = {} }) {
  const { apiBase, routeBase } = useOrg();
  const { heading, subheading, limit = 8 } = content;
  const { data, loading } = useStoreData(`${apiBase}/products?sort=newest&page=1`, (value) =>
    asArray(value?.products).slice(0, limit)
  );
  const products = data || [];

  if (products.length === 0) {
    // Nothing yet (first visit or server still starting): show placeholders, never a blank gap
    return data === null || loading ? <ProductGridSkeleton heading={heading} /> : null;
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          {heading && <h2 className="text-2xl font-display font-bold text-gray-900">{heading}</h2>}
          {subheading && <p className="text-gray-500 text-sm mt-1">{subheading}</p>}
        </div>
        <Link to={`${routeBase}/products`} className="text-brand-600 text-sm font-medium hover:underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p, i) => (
          <motion.div
            key={p._id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
          >
            <ProductCard product={p} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
