import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios.js';
import { useOrg } from '../context/OrgContext.jsx';
import { getImageUrl } from '../utils/getImageUrl.js';
import Loader from '../components/Loader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const paymentMethodLabels = {
  cash_on_delivery: 'Cash on Delivery',
  bkash: 'bKash / বিকাশ',
  nagad: 'Nagad / নগদ',
  bangla_qr: 'Bangla QR',
};

export default function OrderDetail() {
  const { apiBase, routeBase } = useOrg();
  const { id } = useParams();
  const base = routeBase;
  const [order, setOrder] = useState(null);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: orderData }, { data: exchangeData }] = await Promise.all([
          api.get(`${apiBase}/orders/${id}`),
          api.get(`${apiBase}/exchanges/mine`),
        ]);
        setOrder(orderData);
        setExchanges(exchangeData.filter((ex) => ex.order === id || ex.order?._id === id));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [apiBase, id]);

  if (loading) return <Loader />;
  if (!order) return <p className="text-center py-20 text-gray-500">Order not found.</p>;

  let paymentStatus = 'Awaiting payment verification';
  if (order.isPaid) paymentStatus = `Paid on ${new Date(order.paidAt).toLocaleDateString()}`;
  else if (order.paymentMethod === 'cash_on_delivery') paymentStatus = 'Pay on delivery';
  const exchangeForItem = (itemId) => exchanges.find((ex) => ex.orderItemId === itemId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-display font-bold text-gray-900">
          Order #{order._id.slice(-8).toUpperCase()}
        </h1>
        <StatusBadge status={order.status} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-medium text-gray-700 mb-1">Shipping Address</h3>
            <p className="text-gray-500">
              {order.shippingAddress.street}, {order.shippingAddress.city}
              <br />
              {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              <br />
              Phone: {order.shippingAddress.phone}
            </p>
          </div>
          <div>
            <h3 className="font-medium text-gray-700 mb-1">Payment</h3>
            <p className="text-gray-500">
              Method: {paymentMethodLabels[order.paymentMethod] || 'Cash on Delivery'}
              <br />
              Status: {paymentStatus}
              {order.paymentResult?.transactionId && (
                <>
                  <br />
                  Transaction ID: {order.paymentResult.transactionId}
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm divide-y">
        {order.orderItems.map((item) => {
          const existingExchange = exchangeForItem(item._id);
          return (
            <div key={item._id} className="p-4 flex items-center gap-4">
              <img src={getImageUrl(item.image)} alt={item.name} className="h-16 w-16 object-cover rounded-lg" />
              <div className="flex-1">
                <Link to={`${base}/products/${item.product}`} className="font-medium text-gray-800 hover:text-brand-700 transition-colors">
                  {item.name}
                </Link>
                <p className="text-sm text-gray-500">
                  Qty {item.qty} &times; ৳{item.price.toLocaleString()}
                </p>
              </div>
              {existingExchange ? (
                <div className="max-w-xs text-right">
                  <p className="text-xs text-gray-500 mb-1">Exchange request</p>
                  <StatusBadge status={existingExchange.status} />
                  {existingExchange.adminNote && (
                    <p className="mt-2 text-left text-xs text-gray-600">
                      <span className="font-semibold text-gray-700">Admin feedback: </span>
                      {existingExchange.adminNote}
                    </p>
                  )}
                </div>
              ) : (
                order.status === 'Delivered' && (
                  <Link
                    to={`${base}/orders/${order._id}/exchange/${item._id}`}
                    className="text-sm text-brand-600 hover:underline whitespace-nowrap"
                  >
                    Request Exchange
                  </Link>
                )
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 space-y-1 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Items</span>
          <span>৳{order.itemsPrice.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span>৳{order.shippingPrice.toLocaleString()}</span>
        </div>
        <div className="flex justify-between font-semibold text-gray-900 text-base pt-1">
          <span>Total</span>
          <span>৳{order.totalPrice.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
