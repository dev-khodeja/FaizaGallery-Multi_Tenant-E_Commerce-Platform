import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import Loader from '../../components/Loader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_METHODS = {
  cash_on_delivery: 'Cash on Delivery',
  bkash: 'bKash',
  nagad: 'Nagad',
  bangla_qr: 'Bangla QR',
};

export default function AdminOrders() {
  const api = useScopedApi();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    api
      .get('/orders/admin/all')
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(loadOrders, [api.get]);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === id ? data : o)));
      toast.success('Order status updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const handleMarkPaid = async (order) => {
    try {
      const { data } = await api.put(`/orders/${order._id}/payment`, { isPaid: true });
      setOrders((prev) => prev.map((current) => (current._id === order._id ? data : current)));
      toast.success('Payment marked as verified');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment update failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-gray-900 mb-6">Orders</h1>
      <div className="bg-white rounded-2xl shadow-sm divide-y">
        {orders.map((order) => (
          <div key={order._id} className="p-4 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[180px]">
              <p className="font-medium text-gray-800">#{order._id.slice(-8).toUpperCase()}</p>
              <p className="text-xs text-gray-400">
                {order.user?.name || order.guestCustomer?.name || 'Guest customer'} &middot;{' '}
                {order.guestCustomer?.email || order.user?.email || 'No email'} &middot;{' '}
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {PAYMENT_METHODS[order.paymentMethod] || 'Cash on Delivery'}
                {order.paymentResult?.transactionId && ` · Transaction ID: ${order.paymentResult.transactionId}`}
              </p>
            </div>
            <span className="text-sm font-semibold text-gradient">৳{order.totalPrice.toLocaleString()}</span>
            <span className={`text-xs font-medium ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
              {order.isPaid ? 'Paid' : 'Unpaid'}
            </span>
            {!order.isPaid && order.status !== 'Cancelled' && (
              <button
                type="button"
                onClick={() => handleMarkPaid(order)}
                className="rounded-full border border-green-200 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
              >
                Verify payment
              </button>
            )}
            <StatusBadge status={order.status} />
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(order._id, e.target.value)}
              className="border border-gray-300 rounded-md text-sm px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        ))}
        {orders.length === 0 && <p className="p-6 text-sm text-gray-500">No orders yet.</p>}
      </div>
    </div>
  );
}
