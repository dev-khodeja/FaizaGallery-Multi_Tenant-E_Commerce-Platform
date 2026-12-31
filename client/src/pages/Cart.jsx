import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useOrg } from '../context/OrgContext.jsx';
import { getImageUrl } from '../utils/getImageUrl.js';

export default function Cart() {
  const { items, updateQty, removeItem, itemsPrice } = useCart();
  const { routeBase } = useOrg();
  const navigate = useNavigate();
  const base = routeBase;

  const handleCheckout = () => {
    navigate(`${base}/checkout`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">Your cart is empty.</p>
        <Link to={`${base}/products`} className="text-brand-600 hover:underline font-medium">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-display font-bold text-gray-900">Shopping Cart</h1>
        {items.map((item) => (
          <div key={item.product} className="bg-white rounded-2xl shadow-sm p-4 flex gap-4 items-center">
            <img
              src={getImageUrl(item.image)}
              alt={item.name}
              className="h-20 w-20 object-cover rounded-lg"
            />
            <div className="flex-1">
              <Link to={`${base}/products/${item.product}`} className="font-medium text-gray-800 hover:text-brand-700 transition-colors">
                {item.name}
              </Link>
              <p className="text-gradient font-bold mt-1">৳{item.price.toLocaleString()}</p>
            </div>
            <select
              value={item.qty}
              onChange={(e) => updateQty(item.product, Number(e.target.value))}
              className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {Array.from({ length: Math.min(item.stock || 10, 10) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <button
              onClick={() => removeItem(item.product)}
              className="text-red-500 hover:text-red-700 text-sm transition-colors"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 h-fit space-y-4">
        <h2 className="text-lg font-display font-semibold text-gray-900">Order Summary</h2>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Items</span>
          <span>৳{itemsPrice.toLocaleString()}</span>
        </div>
        <p className="text-xs text-gray-400">Shipping calculated at checkout.</p>
        <button
          onClick={handleCheckout}
          className="w-full bg-brand-gradient hover:shadow-glow text-white font-semibold py-2.5 rounded-full hover:-translate-y-0.5 transition-all"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
