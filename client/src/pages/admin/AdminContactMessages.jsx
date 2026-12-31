import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import Loader from '../../components/Loader.jsx';

export default function AdminContactMessages() {
  const api = useScopedApi();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    api
      .get('/contact-messages')
      .then(({ data }) => setMessages(data))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load contact messages'))
      .finally(() => setLoading(false));
  }, [api]);

  const toggleReadStatus = async (message) => {
    const isRead = !message.readAt;
    setUpdating((current) => ({ ...current, [message._id]: true }));
    try {
      const { data } = await api.put(`/contact-messages/${message._id}/read-status`, { isRead });
      setMessages((current) => current.map((item) => (item._id === message._id ? data : item)));
      toast.success(isRead ? 'Message marked as read' : 'Message marked as unread');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update message');
    } finally {
      setUpdating((current) => ({ ...current, [message._id]: false }));
    }
  };

  if (loading) return <Loader />;

  const unreadCount = messages.filter((message) => !message.readAt).length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Contact Messages</h1>
          <p className="mt-1 text-sm text-gray-500">{unreadCount} unread message(s)</p>
        </div>
      </div>

      {messages.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-sm text-gray-500">No contact messages yet.</p>
      ) : (
        <div className="space-y-3">
          {messages.map((message) => (
            <article
              key={message._id}
              className={`rounded-2xl bg-white p-5 shadow-sm ${message.readAt ? '' : 'border-l-4 border-brand-500'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-gray-900">{message.name}</h2>
                    {!message.readAt && (
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                        New
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${encodeURIComponent(message.email)}`}
                    className="text-sm text-brand-600 hover:underline"
                  >
                    {message.email}
                  </a>
                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(message.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={updating[message._id]}
                  onClick={() => toggleReadStatus(message)}
                  className="rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  {updating[message._id] ? 'Saving...' : message.readAt ? 'Mark unread' : 'Mark as read'}
                </button>
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                {message.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
