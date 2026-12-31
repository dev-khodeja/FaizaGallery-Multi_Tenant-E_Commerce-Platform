import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useOrg } from '../../context/OrgContext.jsx';
import Loader from '../../components/Loader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function DashboardOverview() {
  const { user } = useAuth();
  const { apiBase, routeBase } = useOrg();
  const base = routeBase;
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`${apiBase}/orders/mine`)
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  }, [apiBase]);

  if (loading) return <Loader />;

  const totalOrders = orders.length;
  const totalSpent = orders.filter((o) => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
  const recentOrders = orders.slice(0, 3);

  const stats = [
    { label: 'Total Orders', value: totalOrders },
    { label: 'Total Spent', value: `৳${totalSpent.toLocaleString()}` },
    { label: 'Pending Orders', value: pendingOrders },
  ];

  const quickLinks = [
    { to: `${base}/dashboard/settings`, label: 'Account Settings', desc: 'Update your name, email, and password' },
    { to: `${base}/dashboard/billing`, label: 'Billing Details', desc: 'Manage your saved billing address' },
    { to: `${base}/orders`, label: 'Order History', desc: 'View and track all your orders' },
    { to: `${base}/dashboard/exchanges`, label: 'Exchanges & Refunds', desc: 'Request a review and see admin decisions' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}</h1>
        <p className="text-gray-500 text-sm mt-1">Here's a snapshot of your account.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl shadow-sm p-5">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Recent Orders</h2>
          <Link to={`${base}/orders`} className="text-sm text-brand-600 hover:underline">
            View all
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-gray-500">You haven't placed any orders yet.</p>
        ) : (
          <div className="divide-y">
            {recentOrders.map((order) => (
              <Link
                key={order._id}
                to={`${base}/orders/${order._id}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gradient">৳{order.totalPrice.toLocaleString()}</span>
                  <StatusBadge status={order.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {quickLinks.map((q) => (
          <Link
            key={q.to}
            to={q.to}
            className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <p className="font-semibold text-gray-800">{q.label}</p>
            <p className="text-xs text-gray-500 mt-1">{q.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
