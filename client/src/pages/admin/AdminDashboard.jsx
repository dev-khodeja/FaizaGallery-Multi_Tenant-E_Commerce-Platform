import React, { useEffect, useState } from 'react';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import Loader from '../../components/Loader.jsx';

export default function AdminDashboard() {
  const api = useScopedApi();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ordersRes, exchangesRes, productsRes] = await Promise.all([
          api.get('/orders/admin/all'),
          api.get('/exchanges/admin/all'),
          api.get('/products?page=1'),
        ]);

        const orders = ordersRes.data;
        const revenue = orders.filter((o) => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
        const pendingExchanges = exchangesRes.data.filter((e) => e.status === 'Pending').length;

        setStats({
          totalOrders: orders.length,
          pendingOrders: orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length,
          revenue,
          totalProducts: productsRes.data.total,
          pendingExchanges,
        });
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api.get]);

  if (loading || !stats) return <Loader />;

  const cards = [
    { label: 'Total Orders', value: stats.totalOrders, icon: '📦' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳' },
    { label: 'Revenue Collected', value: `৳${stats.revenue.toLocaleString()}`, icon: '💰' },
    { label: 'Products Listed', value: stats.totalProducts, icon: '🏷️' },
    { label: 'Pending Exchanges', value: stats.pendingExchanges, icon: '🔄' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-5 flex items-center gap-4">
            <span className="h-11 w-11 rounded-xl bg-brand-gradient-soft flex items-center justify-center text-xl">{c.icon}</span>
            <div>
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">{c.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
