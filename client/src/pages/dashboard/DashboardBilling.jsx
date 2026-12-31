import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';

export default function DashboardBilling() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.billingAddress?.name || '',
    street: user?.billingAddress?.street || '',
    city: user?.billingAddress?.city || '',
    postalCode: user?.billingAddress?.postalCode || '',
    country: user?.billingAddress?.country || '',
    phone: user?.billingAddress?.phone || '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateProfile({ billingAddress: form });
      toast.success('Billing details saved');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Billing Details</h1>
        <p className="text-gray-500 text-sm mt-1">This address is used for invoices and billing correspondence.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
          <div>
            <label className="text-sm text-gray-600 block mb-1">Billing Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Full name or company name"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              name="street"
              value={form.street}
              onChange={handleChange}
              placeholder="Street"
              className="border border-gray-300 rounded-md px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="City"
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              placeholder="Postal code"
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              name="country"
              value={form.country}
              onChange={handleChange}
              placeholder="Country"
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone"
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-brand-gradient hover:shadow-glow text-white font-semibold px-5 py-2.5 rounded-full text-sm disabled:opacity-50 hover:-translate-y-0.5 transition-all"
          >
            {submitting ? 'Saving...' : 'Save Billing Details'}
          </button>
        </form>
      </div>
    </div>
  );
}
