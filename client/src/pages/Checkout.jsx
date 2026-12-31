import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useOrg } from '../context/OrgContext.jsx';
import { getImageUrl } from '../utils/getImageUrl.js';
import { DISTRICTS, matchDistrict } from '../utils/districts.js';
import { getShippingPrice, isDhaka, DHAKA_SHIPPING_PRICE, OUTSIDE_DHAKA_SHIPPING_PRICE } from '../utils/shipping.js';


export default function Checkout() {
  const { items, itemsPrice, clearCart } = useCart();
  const { user } = useAuth();
  const { apiBase, routeBase, organization } = useOrg();
  const navigate = useNavigate();
  const base = routeBase;

  const [address, setAddress] = useState({
    name: user?.name || '',
    email: user?.email || '',
    street: user?.address?.street || '',
    city: matchDistrict(user?.address?.city),
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || '',
    phone: user?.address?.phone || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [transactionId, setTransactionId] = useState('');

  const paymentOptions = [
    { value: 'cash_on_delivery', label: 'Cash on Delivery', detail: 'Pay in cash when your order arrives.' },
    ...(organization?.payment?.bkashNumber
      ? [{ value: 'bkash', label: 'bKash / বিকাশ', detail: `Send money to ${organization.payment.bkashNumber}.` }]
      : []),
    ...(organization?.payment?.nagadNumber
      ? [{ value: 'nagad', label: 'Nagad / নগদ', detail: `Send money to ${organization.payment.nagadNumber}.` }]
      : []),
    ...(organization?.payment?.banglaQrUrl
      ? [{ value: 'bangla_qr', label: 'Bangla QR', detail: 'Scan the QR code to pay.' }]
      : []),
  ];

  const shippingPrice = getShippingPrice(address.city);

  const handleChange = (e) => setAddress((a) => ({ ...a, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const { data: order } = await api.post(`${apiBase}/orders`, {
        orderItems: items.map((i) => ({ product: i.product, qty: i.qty })),
        shippingAddress: address,
        paymentMethod,
        transactionId: paymentMethod === 'cash_on_delivery' ? undefined : transactionId,
      });

      clearCart();
      toast.success(
        paymentMethod === 'cash_on_delivery'
          ? 'Order placed! Pay with cash on delivery.'
          : 'Order placed! Your payment will be verified by the store.'
      );
      navigate(user ? `${base}/orders/${order._id}` : `${base}/products`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-display font-bold text-gray-900 mb-6">Checkout</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-6">
        <div>
          <h2 className="font-semibold text-gray-800 mb-3">Shipping Address</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              name="name"
              value={address.name}
              onChange={handleChange}
              placeholder="Your name"
              required
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <input
              type="email"
              name="email"
              value={address.email}
              onChange={handleChange}
              placeholder="Email (optional)"
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <input
              name="street"
              value={address.street}
              onChange={handleChange}
              placeholder="Street address"
              required
              className="border border-gray-300 rounded-md px-3 py-2 text-sm sm:col-span-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <select
              name="city"
              value={address.city}
              onChange={handleChange}
              required
              className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Select city / district</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
            <input
              name="postalCode"
              value={address.postalCode}
              onChange={handleChange}
              placeholder="Postal code"
              required
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <input
              name="country"
              value={address.country}
              onChange={handleChange}
              placeholder="Country"
              required
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <input
              name="phone"
              value={address.phone}
              onChange={handleChange}
              placeholder="Phone number"
              required
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <div>
          <h2 className="font-semibold text-gray-800 mb-3">Payment Method</h2>
          <div className="space-y-2">
            {paymentOptions.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 ${
                  paymentMethod === option.value ? 'border-brand-400 bg-brand-gradient-soft' : 'border-gray-200'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option.value}
                  checked={paymentMethod === option.value}
                  onChange={() => setPaymentMethod(option.value)}
                  className="mt-1 accent-brand-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-gray-800">{option.label}</span>
                  <span className="block text-xs text-gray-500">{option.detail}</span>
                </span>
              </label>
            ))}
          </div>
          {paymentMethod === 'bangla_qr' && organization?.payment?.banglaQrUrl && (
            <div className="mt-4 rounded-xl border border-gray-200 p-4 text-center">
              <img
                src={getImageUrl(organization.payment.banglaQrUrl)}
                alt="Bangla QR payment"
                className="mx-auto max-h-64 w-64 object-contain"
              />
              <p className="mt-2 text-xs text-gray-500">Scan this Bangla QR code with your supported banking app.</p>
            </div>
          )}
          {paymentMethod !== 'cash_on_delivery' && (
            <div className="mt-4">
              <label htmlFor="transactionId" className="mb-1 block text-sm text-gray-600">
                Transaction ID
              </label>
              <input
                id="transactionId"
                value={transactionId}
                onChange={(event) => setTransactionId(event.target.value)}
                required
                placeholder="Enter the transaction ID after payment"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                Payment is manual. Your order will remain unpaid until the store verifies the transaction.
              </p>
            </div>
          )}
        </div>

        <div className="border-t pt-4 space-y-1 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Items</span>
            <span>৳{itemsPrice.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Shipping {address.city ? (isDhaka(address.city) ? '(Dhaka)' : '(Outside Dhaka)') : ''}</span>
            <span>৳{shippingPrice}</span>
          </div>
          <p className="text-xs text-gray-400">
            Delivery: ৳{DHAKA_SHIPPING_PRICE} inside Dhaka, ৳{OUTSIDE_DHAKA_SHIPPING_PRICE} outside Dhaka (based on the city you select).
          </p>
          <div className="flex justify-between font-semibold text-gray-900 text-base pt-1">
            <span>Total</span>
            <span>৳{(itemsPrice + shippingPrice).toLocaleString()}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-gradient hover:shadow-glow text-white font-semibold py-2.5 rounded-full disabled:opacity-50 hover:-translate-y-0.5 transition-all"
        >
          {submitting ? 'Placing order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}
