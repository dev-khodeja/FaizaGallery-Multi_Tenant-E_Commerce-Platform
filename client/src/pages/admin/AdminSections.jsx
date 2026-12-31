import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import { SECTION_REGISTRY, SECTION_TYPES } from '../../constants/sectionRegistry.js';
import SectionForm from '../../components/admin/SectionForm.jsx';
import Loader from '../../components/Loader.jsx';

const PAGES = [
  { value: 'home', label: 'Home' },
  { value: 'about', label: 'About' },
  { value: 'contact', label: 'Contact' },
];

export default function AdminSections() {
  const api = useScopedApi();
  const [page, setPage] = useState('home');
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [picking, setPicking] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addingType, setAddingType] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get(`/sections?page=${page}`)
      .then(({ data }) => setSections(data))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [page, api.get]);

  const closeEditors = () => {
    setPicking(false);
    setAddingType(null);
    setEditingId(null);
  };

  const handleCreate = async (content) => {
    try {
      await api.post('/sections', { page, type: addingType, content });
      toast.success('Section added');
      closeEditors();
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add section');
    }
  };

  const handleUpdate = async (id, content) => {
    try {
      await api.put(`/sections/${id}`, { content });
      toast.success('Section updated');
      closeEditors();
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update section');
    }
  };

  const handleToggleActive = async (section) => {
    try {
      await api.put(`/sections/${section._id}`, { isActive: !section.isActive });
      setSections((prev) => prev.map((s) => (s._id === section._id ? { ...s, isActive: !s.isActive } : s)));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this section?')) return;
    try {
      await api.delete(`/sections/${id}`);
      toast.success('Section deleted');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const move = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const reordered = [...sections];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setSections(reordered);
    try {
      await api.put('/sections/reorder', { page, orderedIds: reordered.map((s) => s._id) });
    } catch (error) {
      toast.error('Failed to save order');
      load();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Storefront Sections</h1>
          <p className="text-sm text-gray-500 mt-1">Build the page by adding, reordering, and editing sections.</p>
        </div>
        <button
          onClick={() => {
            closeEditors();
            setPicking(true);
          }}
          className="bg-brand-gradient hover:shadow-glow text-white text-sm font-semibold px-4 py-2 rounded-full hover:-translate-y-0.5 transition-all"
        >
          + Add Section
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {PAGES.map((p) => (
          <button
            key={p.value}
            onClick={() => {
              closeEditors();
              setPage(p.value);
            }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              page === p.value ? 'bg-brand-gradient text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {picking && (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-6 border border-brand-200">
          <h2 className="font-semibold text-gray-800 mb-3">Choose a section type</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SECTION_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => {
                  setPicking(false);
                  setAddingType(type);
                }}
                className="text-left border border-gray-200 rounded-xl p-3 hover:border-brand-400 hover:shadow-sm transition-all"
              >
                <p className="font-medium text-gray-800 text-sm">{SECTION_REGISTRY[type].label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{SECTION_REGISTRY[type].description}</p>
              </button>
            ))}
          </div>
          <button onClick={closeEditors} className="text-sm text-gray-500 hover:text-gray-700 mt-4">
            Cancel
          </button>
        </div>
      )}

      {addingType && (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-6 border border-brand-200">
          <h2 className="font-semibold text-gray-800 mb-3">New: {SECTION_REGISTRY[addingType].label}</h2>
          <SectionForm type={addingType} initialContent={{}} onSubmit={handleCreate} onCancel={closeEditors} submitLabel="Add Section" />
        </div>
      )}

      {loading ? (
        <Loader />
      ) : sections.length === 0 && !picking && !addingType ? (
        <p className="text-gray-500 text-sm">No sections yet — click "Add Section" to build this page.</p>
      ) : (
        <div className="space-y-3">
          {sections.map((section, index) => (
            <div key={section._id} className="bg-white rounded-2xl shadow-sm p-4">
              {editingId === section._id ? (
                <>
                  <h3 className="font-semibold text-gray-800 mb-3">Edit: {SECTION_REGISTRY[section.type]?.label}</h3>
                  <SectionForm
                    type={section.type}
                    initialContent={section.content}
                    onSubmit={(content) => handleUpdate(section._id, content)}
                    onCancel={closeEditors}
                  />
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      className="text-gray-400 hover:text-brand-600 disabled:opacity-30"
                      aria-label="Move up"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => move(index, 1)}
                      disabled={index === sections.length - 1}
                      className="text-gray-400 hover:text-brand-600 disabled:opacity-30"
                      aria-label="Move down"
                    >
                      ▼
                    </button>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{SECTION_REGISTRY[section.type]?.label || section.type}</p>
                    <p className="text-xs text-gray-400 truncate max-w-md">
                      {section.content?.items?.[0]?.heading ||
                        (section.type === 'hero' ? `${section.content?.items?.length || 0} carousel images` : null) ||
                        section.content?.heading ||
                        section.content?.text ||
                        section.content?.badgeText ||
                        '—'}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-gray-500">
                    <input
                      type="checkbox"
                      checked={section.isActive}
                      onChange={() => handleToggleActive(section)}
                      className="accent-brand-600"
                    />
                    Active
                  </label>
                  <button
                    onClick={() => {
                      closeEditors();
                      setEditingId(section._id);
                    }}
                    className="text-sm text-brand-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button onClick={() => handleDelete(section._id)} className="text-sm text-red-500 hover:underline">
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
