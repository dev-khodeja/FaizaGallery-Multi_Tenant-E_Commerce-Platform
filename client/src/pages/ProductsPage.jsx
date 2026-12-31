import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import api, { asArray } from '../api/axios.js';
import { useOrg } from '../context/OrgContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import Loader from '../components/Loader.jsx';

export default function ProductsPage() {
  const { apiBase, organization } = useOrg();
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!organization) return;
      setLoading(true);
      try {
        let categoryId = '';
        if (slug) {
          const { data } = await api.get(`${apiBase}/categories/${slug}`);
          if (cancelled) return;
          setCategory(data);
          categoryId = data._id;
        } else {
          setCategory(null);
        }

        const params = new URLSearchParams();
        if (categoryId) params.set('category', categoryId);
        if (search) params.set('search', search);
        if (sort) params.set('sort', sort);
        params.set('page', String(page));

        const { data } = await api.get(`${apiBase}/products?${params.toString()}`);
        if (cancelled) return;
        setProducts(asArray(data?.products));
        setPages(data?.pages || 1);
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [apiBase, organization, slug, search, sort, page]);

  useEffect(() => setPage(1), [slug, search, sort]);

  const title = category ? category.name : search ? `Results for "${search}"` : 'All Products';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h1 className="text-2xl font-display font-bold text-gray-900">{title}</h1>
        <select
          value={sort}
          onChange={(e) => setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set('sort', e.target.value);
            return next;
          })}
          className="border border-gray-300 rounded-md text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : products.length === 0 ? (
        <p className="text-gray-500 py-16 text-center">No products found.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          <Pagination page={page} pages={pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
