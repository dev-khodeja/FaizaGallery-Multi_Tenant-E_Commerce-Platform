import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import { useOrg } from '../../context/OrgContext.jsx';
import Loader from '../../components/Loader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { getImageUrl } from '../../utils/getImageUrl.js';

export default function DashboardExchanges() {
  const { apiBase, routeBase } = useOrg();
  const [orders, setOrders] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`${apiBase}/orders/mine`),
      api.get(`${apiBase}/exchanges/mine`),
    ])
      .then(([{ data: orderData }, { data: exchangeData }]) => {
        setOrders(orderData);
        setExchanges(exchangeData);
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || 'Could not load exchange requests');
      })
      .finally(() => setLoading(false));
  }, [apiBase]);

  if (loading) return <Loader />;

  const exchangeForItem = (itemId) => exchanges.find((exchange) => exchange.orderItemId === itemId);
  const eligibleOrders = orders.filter(
    (order) => order.status === 'Delivered' || order.orderItems.some((item) => exchangeForItem(item._id))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Exchanges & refunds</h1>
        <p className="mt-1 text-sm text-gray-500">
          Request a review for a wrong, damaged, defective, or missing item. Our team will review it and send you a decision here.
        </p>
      </div>

      {eligibleOrders.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-sm text-gray-500 shadow-sm">
          Exchange requests are available for delivered orders. Your delivered items will appear here.
        </div>
      ) : (
        <div className="space-y-4">
          {eligibleOrders.map((order) => (
            <section key={order._id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-5 py-4">
                <div>
                  <h2 className="font-semibold text-gray-800">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h2>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <Link
                  to={`${routeBase}/orders/${order._id}`}
                  className="text-sm text-brand-600 hover:underline"
                >
                  View order
                </Link>
              </div>
              <div className="divide-y divide-gray-100">
                {order.orderItems.map((item) => {
                  const exchange = exchangeForItem(item._id);
                  return (
                    <div key={item._id} className="flex flex-wrap items-center gap-4 p-5">
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <div className="min-w-[180px] flex-1">
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-500">Qty {item.qty}</p>
                        {exchange && (
                          <>
                            <p className="mt-2 text-sm text-gray-600">
                              <span className="font-medium">Issue:</span> {exchange.issueType || 'Other'} — {exchange.reason}
                            </p>
                            {exchange.adminNote && (
                              <p className="mt-1 text-sm text-gray-600">
                                <span className="font-medium">Admin feedback:</span> {exchange.adminNote}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                      {exchange ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">{exchange.resolutionType}</span>
                          <StatusBadge status={exchange.status} />
                        </div>
                      ) : (
                        <Link
                          to={`${routeBase}/orders/${order._id}/exchange/${item._id}`}
                          className="rounded-full bg-brand-gradient px-4 py-2 text-sm font-semibold text-white hover:shadow-glow"
                        >
                          Request exchange / refund
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
