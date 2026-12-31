import React from 'react';
import { motion } from 'framer-motion';
import Rating from '../Rating.jsx';

export default function TestimonialsSection({ content = {} }) {
  const { heading, items = [] } = content;
  if (items.length === 0) return null;

  return (
    <section>
      {heading && <h2 className="text-2xl font-display font-bold text-gray-900 mb-6 text-center">{heading}</h2>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100"
          >
            <Rating value={t.rating || 5} numReviews={0} />
            <p className="text-gray-600 leading-relaxed mt-3 mb-4">&ldquo;{t.quote}&rdquo;</p>
            <div className="flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-brand-gradient text-white flex items-center justify-center text-sm font-semibold">
                {t.name?.[0]?.toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-800">{t.name}</p>
                {t.role && <p className="text-xs text-gray-400">{t.role}</p>}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
