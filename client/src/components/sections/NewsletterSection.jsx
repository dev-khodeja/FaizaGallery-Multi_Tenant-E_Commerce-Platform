import React, { useState } from 'react';
import toast from 'react-hot-toast';

export default function NewsletterSection({ content = {} }) {
  const { heading, subtext } = content;
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    toast.success("You're on the list!");
    setEmail('');
  };

  return (
    <section className="rounded-3xl bg-gray-900 text-white px-6 sm:px-12 py-12 text-center overflow-hidden relative">
      <div className="absolute inset-0 bg-brand-gradient opacity-20" aria-hidden="true" />
      <div className="relative">
        {heading && <h2 className="text-2xl sm:text-3xl font-display font-bold">{heading}</h2>}
        {subtext && <p className="text-gray-300 mt-2 max-w-md mx-auto">{subtext}</p>}
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="flex-1 rounded-full px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          <button
            type="submit"
            className="bg-brand-gradient text-white font-semibold px-6 py-2.5 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
