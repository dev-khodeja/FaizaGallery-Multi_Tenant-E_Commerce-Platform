import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useScopedApi, useAdminScope } from '../../context/AdminScopeContext.jsx';
import { getImageUrl } from '../../utils/getImageUrl.js';
import Loader from '../../components/Loader.jsx';
import Pagination from '../../components/Pagination.jsx';

export default function AdminProducts() {
  const api = useScopedApi();
  const { basePath } = useAdminScope();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const loadProducts = (targetPage = page) => {
    setLoading(true);
    api
      .get(`/products?page=${targetPage}`)
      .then(({ data }) => {
        setProducts(data.products);
        setPages(data.pages);
      })
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => loadProducts(page), [page, api.get]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadProducts(page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-gray-900">Products</h1>
        <Link
          to={`${basePath}/products/new`}
          className="bg-brand-gradient hover:shadow-glow text-white text-sm font-semibold px-4 py-2 rounded-full hover:-translate-y-0.5 transition-all"
        >
          + New Product
        </Link>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm divide-y">
          {products.map((p) => (
            <div key={p._id} className="p-4 flex items-center gap-4">
              <img src={getImageUrl(p.images?.[0])} alt={p.name} className="h-12 w-12 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="font-medium text-gray-800">{p.name}</p>
                <p className="text-xs text-gray-400">{p.category?.name} &middot; Stock: {p.stock}</p>
              </div>
              <span className="text-sm font-semibold text-gradient">৳{p.price.toLocaleString()}</span>
              <Link to={`${basePath}/products/${p._id}/edit`} className="text-sm text-brand-600 hover:underline">
                Edit
              </Link>
              <button onClick={() => handleDelete(p._id)} className="text-sm text-red-500 hover:underline">
                Delete
              </button>
            </div>
          ))}
          {products.length === 0 && <p className="p-6 text-sm text-gray-500">No products yet.</p>}
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
