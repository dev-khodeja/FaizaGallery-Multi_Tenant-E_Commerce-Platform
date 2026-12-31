import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import { getImageUrl } from '../../utils/getImageUrl.js';
import Loader from '../../components/Loader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

const STATUSES = ['Pending', 'Approved', 'Rejected', 'Completed'];

export default function AdminExchanges() {
  const api = useScopedApi();
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});
  const [statuses, setStatuses] = useState({});
  const [saving, setSaving] = useState({});

  const loadExchanges = () => {
    setLoading(true);
    api
      .get('/exchanges/admin/all')
      .then(({ data }) => setExchanges(data))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(loadExchanges, [api.get]);

  const handleUpdate = async (id, status) => {
    setSaving((current) => ({ ...current, [id]: true }));
    try {
      const { data } = await api.put(`/exchanges/${id}/status`, { status, adminNote: notes[id] ?? '' });
      setExchanges((prev) => prev.map((ex) => (ex._id === id ? data : ex)));
      setNotes((current) => ({ ...current, [id]: data.adminNote }));
      toast.success('Exchange status and feedback sent');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSaving((current) => ({ ...current, [id]: false }));
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-gray-900 mb-6">Exchange Requests</h1>

      {exchanges.length === 0 ? (
        <p className="text-gray-500">No exchange requests yet.</p>
      ) : (
        <div className="space-y-3">
          {exchanges.map((ex) => (
            <div key={ex._id} className="bg-white rounded-2xl shadow-sm p-4 flex flex-wrap gap-4 items-start">
              <img
                src={getImageUrl(ex.product?.images?.[0])}
                alt=""
                className="h-14 w-14 object-cover rounded-lg"
              />
              <div className="flex-1 min-w-[200px]">
                <p className="font-medium text-gray-800">{ex.product?.name}</p>
                <p className="text-xs text-gray-400">
                  {ex.user?.name} &middot; {ex.resolutionType} &middot; {new Date(ex.createdAt).toLocaleDateString()}
                </p>
                <p className="text-sm font-medium text-gray-700 mt-2">
                  Issue: {ex.issueType || 'Other'}
                </p>
                <p className="text-sm text-gray-600 mt-1">{ex.reason}</p>
              </div>
              <StatusBadge status={ex.status} />
              <div className="flex flex-col gap-2 w-full sm:w-auto">
                <input
                  placeholder="Feedback for the customer"
                  maxLength={1000}
                  value={notes[ex._id] ?? ex.adminNote ?? ''}
                  onChange={(e) => setNotes((n) => ({ ...n, [ex._id]: e.target.value }))}
                  className="border border-gray-300 rounded-md text-sm px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <select
                  value={statuses[ex._id] ?? ex.status}
                  onChange={(e) => setStatuses((current) => ({ ...current, [ex._id]: e.target.value }))}
                  className="border border-gray-300 rounded-md text-sm px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={saving[ex._id] || !(notes[ex._id] ?? ex.adminNote ?? '').trim()}
                  onClick={() => handleUpdate(ex._id, statuses[ex._id] ?? ex.status)}
                  className="rounded-full bg-brand-gradient px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {saving[ex._id] ? 'Sending...' : 'Save status & send feedback'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
