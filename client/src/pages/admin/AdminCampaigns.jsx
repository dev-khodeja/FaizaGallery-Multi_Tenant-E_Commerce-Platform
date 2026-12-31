import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import Loader from '../../components/Loader.jsx';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import { getImageUrl } from '../../utils/getImageUrl.js';
import useAdminOrganization from '../../hooks/useAdminOrganization.js';

const EMPTY_CAMPAIGN = {
  title: '',
  slug: '',
  eyebrow: '',
  headline: '',
  description: '',
  heroImage: '',
  body: '',
  ctaText: '',
  ctaUrl: '',
  status: 'draft',
  startsAt: '',
  endsAt: '',
  seoTitle: '',
  seoDescription: '',
};

const dateForInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
};

export default function AdminCampaigns() {
  const api = useScopedApi();
  const { organization } = useAdminOrganization();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CAMPAIGN);

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/campaigns');
      setCampaigns(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api.get]);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_CAMPAIGN);
  };

  const editCampaign = (campaign) => {
    setEditingId(campaign._id);
    setForm({
      ...EMPTY_CAMPAIGN,
      ...campaign,
      startsAt: dateForInput(campaign.startsAt),
      endsAt: dateForInput(campaign.endsAt),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const uploadHeroImage = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateField('heroImage', data.path);
      toast.success('Campaign image uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const submitCampaign = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
    };
    try {
      if (editingId) {
        await api.put(`/campaigns/${editingId}`, payload);
        toast.success('Campaign updated');
      } else {
        await api.post('/campaigns', payload);
        toast.success('Campaign created');
      }
      resetForm();
      await loadCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save campaign');
    } finally {
      setSaving(false);
    }
  };

  const deleteCampaign = async (campaign) => {
    if (!window.confirm(`Delete the "${campaign.title}" campaign?`)) return;
    try {
      await api.delete(`/campaigns/${campaign._id}`);
      setCampaigns((current) => current.filter((item) => item._id !== campaign._id));
      if (editingId === campaign._id) resetForm();
      toast.success('Campaign deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete campaign');
    }
  };

  const campaignPath = (campaign) =>
    `${organization?.slug ? `/store/${organization.slug}` : ''}/campaigns/${campaign.slug}`;

  const copyCampaignLink = async (campaign) => {
    const url = `${window.location.origin}${campaignPath(campaign)}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Campaign link copied');
    } catch {
      toast.error(`Could not copy link. Share this URL: ${url}`);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Campaign Landing Pages</h1>
        <p className="mt-1 text-sm text-gray-500">
          Create campaign pages, schedule them, and publish a shareable storefront link.
        </p>
      </div>

      <form onSubmit={submitCampaign} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-gray-800">{editingId ? 'Edit campaign' : 'Create a campaign'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <CampaignField label="Campaign name" value={form.title} onChange={(value) => updateField('title', value)} required />
          <CampaignField label="URL slug" value={form.slug} onChange={(value) => updateField('slug', value)} placeholder="summer-sale" />
          <CampaignField label="Eyebrow / badge" value={form.eyebrow} onChange={(value) => updateField('eyebrow', value)} />
          <CampaignField label="Main headline" value={form.headline} onChange={(value) => updateField('headline', value)} required />
          <CampaignField
            label="Short description"
            value={form.description}
            onChange={(value) => updateField('description', value)}
            multiline
          />
          <div>
            <label className="mb-1 block text-sm text-gray-600">Hero image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploading}
              onChange={uploadHeroImage}
              className="text-sm"
            />
            {form.heroImage && (
              <div className="mt-2 flex items-center gap-3">
                <img src={getImageUrl(form.heroImage)} alt="Campaign preview" className="h-20 w-32 rounded-lg object-cover" />
                <button type="button" onClick={() => updateField('heroImage', '')} className="text-sm text-red-500 hover:underline">
                  Remove
                </button>
              </div>
            )}
          </div>
          <CampaignField
            label="Campaign content (blank line starts a new paragraph)"
            value={form.body}
            onChange={(value) => updateField('body', value)}
            multiline
            rows={7}
          />
          <CampaignField label="Button text" value={form.ctaText} onChange={(value) => updateField('ctaText', value)} />
          <CampaignField
            label="Button URL (site path or HTTPS URL)"
            value={form.ctaUrl}
            onChange={(value) => updateField('ctaUrl', value)}
            placeholder="/products"
          />
          <div>
            <label className="mb-1 block text-sm text-gray-600">Publish status</label>
            <select
              value={form.status}
              onChange={(event) => updateField('status', event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <CampaignField
            label="Publish from"
            type="datetime-local"
            value={form.startsAt}
            onChange={(value) => updateField('startsAt', value)}
          />
          <CampaignField
            label="Unpublish at"
            type="datetime-local"
            value={form.endsAt}
            onChange={(value) => updateField('endsAt', value)}
          />
          <CampaignField label="SEO title" value={form.seoTitle} onChange={(value) => updateField('seoTitle', value)} />
          <CampaignField
            label="SEO description"
            value={form.seoDescription}
            onChange={(value) => updateField('seoDescription', value)}
            multiline
          />
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create campaign'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="px-3 text-sm text-gray-500 hover:text-gray-700">
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="font-semibold text-gray-800">Your campaigns</h2>
        {campaigns.map((campaign) => (
          <div key={campaign._id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            {campaign.heroImage && (
              <img src={getImageUrl(campaign.heroImage)} alt="" className="h-16 w-24 rounded-lg object-cover" />
            )}
            <div className="min-w-[180px] flex-1">
              <p className="font-medium text-gray-800">{campaign.title}</p>
              <p className="break-all text-xs text-gray-500">
                {window.location.origin}{campaignPath(campaign)}
              </p>
              <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs ${campaign.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {campaign.status}
              </span>
            </div>
            {campaign.status === 'published' && (
              <Link
                to={campaignPath(campaign)}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-brand-600 hover:underline"
              >
                View page
              </Link>
            )}
            {campaign.status === 'published' && (
              <button
                type="button"
                onClick={() => copyCampaignLink(campaign)}
                className="text-sm text-brand-600 hover:underline"
              >
                Copy link
              </button>
            )}
            <button type="button" onClick={() => editCampaign(campaign)} className="text-sm text-brand-600 hover:underline">
              Edit
            </button>
            <button type="button" onClick={() => deleteCampaign(campaign)} className="text-sm text-red-500 hover:underline">
              Delete
            </button>
          </div>
        ))}
        {campaigns.length === 0 && <p className="rounded-xl bg-white p-5 text-sm text-gray-500">No campaigns created yet.</p>}
      </div>
    </div>
  );
}

function CampaignField({ label, value, onChange, type = 'text', placeholder = '', multiline = false, rows = 3, required = false }) {
  const className = 'w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500';
  return (
    <div>
      <label className="mb-1 block text-sm text-gray-600">{label}</label>
      {multiline ? (
        <textarea rows={rows} value={value || ''} onChange={(event) => onChange(event.target.value)} className={className} />
      ) : (
        <input
          type={type}
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          className={className}
        />
      )}
    </div>
  );
}
