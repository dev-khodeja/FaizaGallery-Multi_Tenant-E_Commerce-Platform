import React from 'react';
import { motion } from 'framer-motion';
import { asArray } from '../../api/axios.js';
import { useOrg } from '../../context/OrgContext.jsx';
import useStoreData from '../../hooks/useStoreData.js';
import CategoryCard from '../CategoryCard.jsx';
import { CategoryGridSkeleton } from '../Skeletons.jsx';

export default function CategoryGridSection({ content = {} }) {
  const { apiBase } = useOrg();
  const { heading, subheading, limit = 8 } = content;
  const { data, loading } = useStoreData(`${apiBase}/categories`, (value) => asArray(value).slice(0, limit));
  const categories = data || [];

  if (categories.length === 0) return data === null || loading ? <CategoryGridSkeleton /> : null;

  return (
    <section>
      {(heading || subheading) && (
        <div className="mb-6">
          {heading && <h2 className="text-2xl font-display font-bold text-gray-900">{heading}</h2>}
          {subheading && <p className="text-gray-500 text-sm mt-1">{subheading}</p>}
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {categories.map((c, i) => (
          <motion.div
            key={c._id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <CategoryCard category={c} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
