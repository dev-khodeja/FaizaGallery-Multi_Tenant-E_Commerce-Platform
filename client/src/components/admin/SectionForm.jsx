import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { SECTION_REGISTRY } from '../../constants/sectionRegistry.js';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import { getImageUrl } from '../../utils/getImageUrl.js';

// Schema-driven edit form for a single CMS section, generated from SECTION_REGISTRY —
// this is what makes the section builder "fully dynamic" without hand-writing a form
// per section type.
export default function SectionForm({ type, initialContent, onSubmit, onCancel, submitLabel = 'Save' }) {
  const definition = SECTION_REGISTRY[type];
  const [content, setContent] = useState(() => {
    const existingContent = initialContent || {};
    const value = { ...definition.defaultContent, ...existingContent };
    if (type === 'hero' && !Array.isArray(existingContent.items)) {
      value.items = existingContent.image ? [{ image: existingContent.image }] : [];
    }
    return value;
  });
  const [uploading, setUploading] = useState(false);
  const api = useScopedApi();

  const setField = (key, value) => setContent((c) => ({ ...c, [key]: value }));

  const items = content.items || [];
  const setItems = (next) => setField('items', next);
  const updateItem = (index, key, value) =>
    setContent((current) => ({
      ...current,
      items: (current.items || []).map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
  const addItem = () => setItems([...items, { ...definition.defaultItem }]);
  const removeItem = (index) => setItems(items.filter((_, i) => i !== index));

  const uploadItemImage = async (index, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateItem(index, 'image', data.path);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(content);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {definition.fields.map((field) => (
        <div key={field.key}>
          <label className="text-sm text-gray-600 block mb-1">{field.label}</label>
          {field.type === 'textarea' ? (
            <textarea
              rows={field.rows || 3}
              value={content[field.key] ?? ''}
              onChange={(e) => setField(field.key, e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          ) : (
            <input
              type={field.type === 'number' ? 'number' : 'text'}
              value={content[field.key] ?? ''}
              onChange={(e) =>
                setField(field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)
              }
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          )}
        </div>
      ))}

      {definition.hasItems && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-gray-600">{type === 'hero' ? 'Carousel images' : 'Items'}</label>
            <button type="button" onClick={addItem} disabled={uploading} className="text-xs text-brand-600 hover:underline font-medium disabled:opacity-50">
              + Add {type === 'hero' ? 'image' : 'item'}
            </button>
          </div>
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-3 space-y-2 relative">
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  disabled={uploading}
                  className="absolute top-2 right-2 text-xs text-red-500 hover:underline"
                >
                  Remove
                </button>
                {definition.itemFields.map((field) => (
                  <div key={field.key}>
                    <label className="text-xs text-gray-500 block mb-0.5">{field.label}</label>
                    {field.type === 'image' ? (
                      <div>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          disabled={uploading}
                          onChange={(e) => {
                            uploadItemImage(index, e.target.files[0]);
                            e.target.value = '';
                          }}
                          className="text-xs"
                        />
                        {uploading && <p className="text-xs text-gray-400 mt-1">Uploading image...</p>}
                        {item[field.key] && (
                          <img
                            src={getImageUrl(item[field.key])}
                            alt=""
                            className="mt-2 h-24 w-full max-w-xs rounded-lg object-cover"
                          />
                        )}
                      </div>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        rows={2}
                        value={item[field.key] ?? ''}
                        onChange={(e) => updateItem(index, field.key, e.target.value)}
                        disabled={uploading}
                        className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    ) : (
                      <input
                        type={field.type === 'number' ? 'number' : 'text'}
                        value={item[field.key] ?? ''}
                        onChange={(e) =>
                          updateItem(index, field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)
                        }
                        disabled={uploading}
                        className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    )}
                  </div>
                ))}
              </div>
            ))}
            {items.length === 0 && <p className="text-xs text-gray-400">No items yet — add one above.</p>}
          </div>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={uploading}
          className="bg-brand-gradient hover:shadow-glow text-white text-sm font-semibold px-5 py-2 rounded-full transition-all"
        >
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className="text-sm text-gray-500 hover:text-gray-700 px-3">
          Cancel
        </button>
      </div>
    </form>
  );
}
