import React, { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { useOrg } from '../context/OrgContext.jsx';

export default function Contact() {
  const { organization, apiBase } = useOrg();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  const info = [
    {
      title: 'Visit Us',
      lines: organization?.contact?.address ? [organization.contact.address] : ['Address not provided'],
      icon: 'M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z',
    },
    {
      title: 'Call Us',
      lines: organization?.contact?.phone ? [organization.contact.phone] : ['Phone not provided'],
      icon: 'M3 5a2 2 0 012-2h2.28a1 1 0 01.95.68l1.1 3.3a1 1 0 01-.27 1.05l-1.4 1.4a12 12 0 006.36 6.36l1.4-1.4a1 1 0 011.05-.27l3.3 1.1a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.16 21 3 14.84 3 7V6z',
    },
    {
      title: 'Email Us',
      lines: organization?.contact?.email ? [organization.contact.email, 'We reply within 24 hours'] : ['Email not provided'],
      icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
    },
  ];

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all fields');
      return;
    }

    setSending(true);

    try {
      await api.post(`${apiBase}/contact`, form);
      toast.success("Message sent! We'll get back to you soon.");
      setForm({ name: '', email: '', message: '' });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <section className="bg-brand-gradient text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
          <p className="uppercase tracking-widest text-white/80 text-xs font-semibold mb-3">Contact</p>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold">Get in Touch</h1>
          <p className="text-white/85 max-w-xl mx-auto mt-4">
            Questions about an order, a product, or a partnership? We'd love to hear from you.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-3 gap-6 -mt-10 sm:-mt-14 relative z-10">
        {info.map((c) => (
          <div key={c.title} className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div className="h-11 w-11 rounded-xl bg-brand-gradient-soft text-brand-600 flex items-center justify-center mb-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={c.icon} />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1.5">{c.title}</h3>
            {c.lines.map((line) => (
              <p key={line} className="text-sm text-gray-500">{line}</p>
            ))}
          </div>
        ))}
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-10">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-gray-900 mb-1">Send us a message</h2>
          <p className="text-sm text-gray-500 mb-6">Fill out the form and our team will get back to you shortly.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                name="message"
                required
                maxLength={5000}
                value={form.message}
                onChange={handleChange}
                rows={5}
                placeholder="How can we help?"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="w-full sm:w-auto bg-brand-gradient hover:shadow-glow disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-full hover:-translate-y-0.5 transition-all"
            >
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
