import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { useOrg } from '../context/OrgContext.jsx';
import Loader from '../components/Loader.jsx';

export default function ExchangeRequest() {
  const { apiBase, routeBase } = useOrg();
  const { orderId, itemId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [issueType, setIssueType] = useState('Wrong product');
  const [reason, setReason] = useState('');
  const [resolutionType, setResolutionType] = useState('exchange');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`${apiBase}/orders/${orderId}`)
      .then(({ data }) => setOrder(data))
      .finally(() => setLoading(false));
  }, [apiBase, orderId]);

  if (loading) return <Loader />;
  if (!order) return <p className="text-center py-20 text-gray-500">Order not found.</p>;

  const item = order.orderItems.find((i) => i._id === itemId);
  if (!item) return <p className="text-center py-20 text-gray-500">Order item not found.</p>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`${apiBase}/exchanges`, {
        orderId,
        orderItemId: itemId,
        issueType,
        reason,
        resolutionType,
      });
      toast.success('Exchange request submitted');
      navigate(`${routeBase}/orders/${orderId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-xl font-display font-bold text-gray-900 mb-1">Request Exchange / Refund</h1>
        <p className="text-sm text-gray-500 mb-6">{item.name}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-600 block mb-1">What would you like?</label>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="exchange"
                  checked={resolutionType === 'exchange'}
                  onChange={(e) => setResolutionType(e.target.value)}
                />
                Exchange item
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="refund"
                  checked={resolutionType === 'refund'}
                  onChange={(e) => setResolutionType(e.target.value)}
                />
                Refund
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="issueType" className="text-sm text-gray-600 block mb-1">What went wrong?</label>
            <select
              id="issueType"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option>Wrong product</option>
              <option>Damaged product</option>
              <option>Defective product</option>
              <option>Missing item</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="reason" className="text-sm text-gray-600 block mb-1">Describe the issue</label>
            <textarea
              id="reason"
              required
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              placeholder="Add details to help us review your request..."
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <p className="text-xs text-gray-400 text-right mt-1">{reason.length}/1000</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-gradient hover:shadow-glow text-white font-semibold py-2.5 rounded-full disabled:opacity-50 hover:-translate-y-0.5 transition-all"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
