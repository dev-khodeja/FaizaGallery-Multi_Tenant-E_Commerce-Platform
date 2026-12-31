import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import { getImageUrl } from '../../utils/getImageUrl.js';
import Loader from '../../components/Loader.jsx';

const emptyForm = { _id: null, name: '', description: '', image: '' };

export default function AdminCategories() {
  const api = useScopedApi();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadCategories = () => {
    setLoading(true);
    api
      .get('/categories')
      .then(({ data }) => setCategories(data))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(loadCategories, [api.get]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, image: data.path }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (form._id) {
        await api.put(`/categories/${form._id}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/categories', form);
        toast.success('Category created');
      }
      setForm(emptyForm);
      loadCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => setForm({ ...category });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      loadCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 mb-6">Categories</h1>
        {loading ? (
          <Loader />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm divide-y">
            {categories.map((cat) => (
              <div key={cat._id} className="p-4 flex items-center gap-4">
                <img src={getImageUrl(cat.image)} alt={cat.name} className="h-12 w-12 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{cat.name}</p>
                  <p className="text-xs text-gray-400">{cat.slug}</p>
                </div>
                <button onClick={() => handleEdit(cat)} className="text-sm text-brand-600 hover:underline">
                  Edit
                </button>
                <button onClick={() => handleDelete(cat._id)} className="text-sm text-red-500 hover:underline">
                  Delete
                </button>
              </div>
            ))}
            {categories.length === 0 && <p className="p-6 text-sm text-gray-500">No categories yet.</p>}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5 h-fit">
        <h2 className="font-medium text-gray-700 mb-4">{form._id ? 'Edit Category' : 'New Category'}</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            rows={3}
          />
          <div>
            <input type="file" accept="image/*" onChange={handleFileChange} className="text-xs" />
            {uploading && <p className="text-xs text-gray-400 mt-1">Uploading...</p>}
            {form.image && (
              <img src={getImageUrl(form.image)} alt="" className="h-16 w-16 object-cover rounded-lg mt-2" />
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-1 bg-brand-gradient hover:shadow-glow text-white text-sm font-semibold py-2 rounded-full disabled:opacity-50 transition-all"
            >
              {form._id ? 'Update' : 'Create'}
            </button>
            {form._id && (
              <button
                type="button"
                onClick={() => setForm(emptyForm)}
                className="px-3 text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
