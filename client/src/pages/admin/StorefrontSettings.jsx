import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useScopedApi } from '../../context/AdminScopeContext.jsx';
import { getImageUrl } from '../../utils/getImageUrl.js';
import Loader from '../../components/Loader.jsx';

const DEFAULT_NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

const DEFAULT_FOOTER_LINKS = [
  { label: 'Shop', path: '/products' },
  { label: 'Track Order', path: '/orders' },
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Refund Policy', path: '/refund-policy' },
  { label: 'Cookie Policy', path: '/cookie-policy' },
];

const DEFAULT_SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/profile.php?id=100064757197254',
  instagram: '',
  twitter: '',
  youtube: '',
  tiktok: '',
  whatsapp: '',
  linkedin: '',
};

const SOCIAL_FIELDS = [
  { key: 'facebook', label: 'Facebook', placeholder: 'https://www.facebook.com/yourpage' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/yourname' },
  { key: 'twitter', label: 'X (Twitter)', placeholder: 'https://x.com/yourname' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://www.youtube.com/@yourchannel' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://www.tiktok.com/@yourname' },
  { key: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/8801XXXXXXXXX' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://www.linkedin.com/company/yourpage' },
];

const DEFAULT_ABOUT = {
  heroEyebrow: 'About FaizaGallery',
  heroTitle: 'Making everyday style simple, honest and reliable.',
  heroDescription: '',
  storyHeading: 'Our Story',
  storyBody: '',
  storyImage: '',
  stats: [
    { label: 'Happy Customers', value: '25K+' },
    { label: 'Products Listed', value: '1,200+' },
    { label: 'Cities Delivered', value: '64' },
    { label: 'Years of Service', value: '5+' },
  ],
  valuesHeading: 'Why Shop With Us',
  values: [
    { title: 'Quality First', description: 'Every piece is selected with comfort, quality, and value in mind.' },
    { title: 'Fast Delivery', description: 'We partner with trusted couriers to get your order to you quickly.' },
    { title: 'Easy Exchanges', description: 'Need a different size? Our exchange process is simple and hassle-free.' },
    { title: 'Here to Help', description: 'Our team is ready to help you find the right look and fit.' },
  ],
  ctaHeading: 'Ready to explore?',
  ctaDescription: 'Browse our latest styles, or reach out if you have questions.',
  shopButtonText: 'Shop Now',
  contactButtonText: 'Contact Us',
};

export default function StorefrontSettings() {
  const api = useScopedApi();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [tagline, setTagline] = useState('');
  const [contact, setContact] = useState({ email: '', phone: '', address: '' });
  const [payment, setPayment] = useState({
    bkashNumber: '',
    nagadNumber: '',
    banglaQrUrl: '',
  });
  const [about, setAbout] = useState(DEFAULT_ABOUT);
  const [storefront, setStorefront] = useState({
    announcement: '',
    navLinks: DEFAULT_NAV_LINKS,
    footerDescription: '',
    footerLinks: DEFAULT_FOOTER_LINKS,
    copyrightText: '',
    socialLinks: DEFAULT_SOCIAL_LINKS,
  });

  useEffect(() => {
    let cancelled = false;
    api
      .get('/organization')
      .then(({ data }) => {
        if (cancelled) return;
        setName(data.name || '');
        setLogoUrl(data.logoUrl || '');
        setTagline(data.tagline || '');
        setContact(data.contact || { email: '', phone: '', address: '' });
        setPayment(data.payment || { bkashNumber: '', nagadNumber: '', banglaQrUrl: '' });
        setAbout({
          ...DEFAULT_ABOUT,
          ...(data.about || {}),
          stats: data.about?.stats || DEFAULT_ABOUT.stats,
          values: data.about?.values || DEFAULT_ABOUT.values,
        });
        setStorefront((current) => ({
          ...current,
          ...(data.storefront || {}),
          navLinks: data.storefront?.navLinks || DEFAULT_NAV_LINKS,
          footerLinks: data.storefront?.footerLinks || DEFAULT_FOOTER_LINKS,
          socialLinks: { ...DEFAULT_SOCIAL_LINKS, ...(data.storefront?.socialLinks || {}) },
        }));
      })
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load storefront settings'))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [api]);

  const updateField = (field, value) => setStorefront((current) => ({ ...current, [field]: value }));
  const updateAboutField = (field, value) => setAbout((current) => ({ ...current, [field]: value }));
  const updateAboutItem = (field, index, key, value) =>
    setAbout((current) => ({
      ...current,
      [field]: current[field].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      ),
    }));
  const addAboutItem = (field, item) => setAbout((current) => ({ ...current, [field]: [...current[field], item] }));
  const removeAboutItem = (field, index) =>
    setAbout((current) => ({ ...current, [field]: current[field].filter((_, itemIndex) => itemIndex !== index) }));
  const updateSocial = (key, value) =>
    setStorefront((current) => ({ ...current, socialLinks: { ...current.socialLinks, [key]: value } }));
  const updateLink = (field, index, key, value) =>
    setStorefront((current) => ({
      ...current,
      [field]: current[field].map((link, i) => (i === index ? { ...link, [key]: value } : link)),
    }));
  const addLink = (field) =>
    setStorefront((current) => ({ ...current, [field]: [...current[field], { label: '', path: '/' }] }));
  const removeLink = (field, index) =>
    setStorefront((current) => ({ ...current, [field]: current[field].filter((_, i) => i !== index) }));

  const handleImageUpload = async (event, setImageUrl, label) => {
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
      setImageUrl(data.path);
      toast.success(`${label} uploaded`);
    } catch (error) {
      toast.error(error.response?.data?.message || `${label} upload failed`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/organization', { name, logoUrl, tagline, contact, payment, about, storefront });
      setName(data.name || '');
      setLogoUrl(data.logoUrl || '');
      setTagline(data.tagline || '');
      setContact(data.contact || { email: '', phone: '', address: '' });
      setPayment(data.payment || { bkashNumber: '', nagadNumber: '', banglaQrUrl: '' });
      setAbout({
        ...DEFAULT_ABOUT,
        ...(data.about || {}),
        stats: data.about?.stats || DEFAULT_ABOUT.stats,
        values: data.about?.values || DEFAULT_ABOUT.values,
      });
      setStorefront((current) => ({ ...current, ...(data.storefront || {}) }));
      toast.success('Storefront settings saved');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save storefront settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-gray-900">Storefront Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Update your brand, contact details, payment options, navigation, and footer content.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-800">Navbar</h2>
          <div>
            <label className="mb-1 block text-sm text-gray-600">Store logo</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploading}
              onChange={(event) => handleImageUpload(event, setLogoUrl, 'Logo')}
              className="text-sm"
            />
            {uploading && <p className="mt-1 text-xs text-gray-400">Uploading logo...</p>}
            {logoUrl && (
              <div className="mt-3 flex items-center gap-3">
                <img src={getImageUrl(logoUrl)} alt="Store logo preview" className="h-14 w-14 rounded-xl object-cover" />
                <button type="button" onClick={() => setLogoUrl('')} className="text-sm text-red-500 hover:underline">
                  Remove logo
                </button>
              </div>
            )}
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm text-gray-600">Store name</label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm text-gray-600">Top announcement</label>
            <input
              value={storefront.announcement}
              onChange={(event) => updateField('announcement', event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <LinkEditor title="Navigation links" links={storefront.navLinks} onAdd={() => addLink('navLinks')}
            onChange={(index, key, value) => updateLink('navLinks', index, key, value)}
            onRemove={(index) => removeLink('navLinks', index)} />
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-800">Footer</h2>
          <div>
            <label className="mb-1 block text-sm text-gray-600">Footer description</label>
            <textarea
              rows={3}
              value={storefront.footerDescription}
              onChange={(event) => updateField('footerDescription', event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="mt-4">
            <h3 className="mb-1 text-sm font-medium text-gray-700">Social media links</h3>
            <p className="mb-3 text-xs text-gray-500">
              Shown as icons in the footer. Leave a field empty to hide that icon. Links must start with https://
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {SOCIAL_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="mb-1 block text-sm text-gray-600">{field.label}</label>
                  <input
                    type="url"
                    value={storefront.socialLinks?.[field.key] || ''}
                    onChange={(event) => updateSocial(field.key, event.target.value)}
                    placeholder={field.placeholder}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-gray-600">Store tagline</label>
              <input
                value={tagline}
                onChange={(event) => setTagline(event.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Contact email</label>
              <input
                type="email"
                value={contact.email || ''}
                onChange={(event) => setContact((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Contact phone</label>
              <input
                value={contact.phone || ''}
                onChange={(event) => setContact((current) => ({ ...current, phone: event.target.value }))}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Corporate Office Address</label>
              <textarea
                rows={2}
                value={contact.address || ''}
                onChange={(event) => setContact((current) => ({ ...current, address: event.target.value }))}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          <LinkEditor title="Footer links" links={storefront.footerLinks} onAdd={() => addLink('footerLinks')}
            onChange={(index, key, value) => updateLink('footerLinks', index, key, value)}
            onRemove={(index) => removeLink('footerLinks', index)} />
          <div className="mt-4">
            <label className="mb-1 block text-sm text-gray-600">Copyright text</label>
            <input
              value={storefront.copyrightText}
              onChange={(event) => updateField('copyrightText', event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-1 font-semibold text-gray-800">Payment settings</h2>
          <p className="mb-4 text-sm text-gray-500">
            These details appear at checkout. Digital payments are manually verified from the Orders page.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-gray-600">bKash payment number</label>
              <input
                value={payment.bkashNumber || ''}
                onChange={(event) => setPayment((current) => ({ ...current, bkashNumber: event.target.value }))}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Nagad payment number</label>
              <input
                value={payment.nagadNumber || ''}
                onChange={(event) => setPayment((current) => ({ ...current, nagadNumber: event.target.value }))}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm text-gray-600">Bangla QR image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploading}
              onChange={(event) =>
                handleImageUpload(
                  event,
                  (url) => setPayment((current) => ({ ...current, banglaQrUrl: url })),
                  'Bangla QR'
                )
              }
              className="text-sm"
            />
            {uploading && <p className="mt-1 text-xs text-gray-400">Uploading image...</p>}
            {payment.banglaQrUrl && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={getImageUrl(payment.banglaQrUrl)}
                  alt="Bangla QR payment preview"
                  className="h-28 w-28 rounded-xl border object-contain"
                />
                <button
                  type="button"
                  onClick={() => setPayment((current) => ({ ...current, banglaQrUrl: '' }))}
                  className="text-sm text-red-500 hover:underline"
                >
                  Remove QR
                </button>
              </div>
            )}
            <p className="mt-2 text-xs text-gray-500">
              Upload your issued Bangla QR image. This does not connect a live payment gateway.
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-1 font-semibold text-gray-800">About page content</h2>
          <p className="mb-4 text-sm text-gray-500">
            Edit the About page hero, Our Story, story image, highlights, values, and call-to-action.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextSetting label="Hero eyebrow" value={about.heroEyebrow} onChange={(value) => updateAboutField('heroEyebrow', value)} />
            <TextSetting label="Hero title" value={about.heroTitle} onChange={(value) => updateAboutField('heroTitle', value)} />
            <TextSetting
              label="Hero description"
              value={about.heroDescription}
              onChange={(value) => updateAboutField('heroDescription', value)}
              multiline
            />
            <TextSetting label="Our Story heading" value={about.storyHeading} onChange={(value) => updateAboutField('storyHeading', value)} />
            <TextSetting
              label="Our Story content (blank line starts a new paragraph)"
              value={about.storyBody}
              onChange={(value) => updateAboutField('storyBody', value)}
              multiline
              rows={7}
            />
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm text-gray-600">Our Story image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploading}
              onChange={(event) =>
                handleImageUpload(event, (url) => updateAboutField('storyImage', url), 'Our Story image')
              }
              className="text-sm"
            />
            {about.storyImage && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={getImageUrl(about.storyImage)}
                  alt="Our Story preview"
                  className="h-28 w-40 rounded-xl object-cover"
                />
                <button
                  type="button"
                  onClick={() => updateAboutField('storyImage', '')}
                  className="text-sm text-red-500 hover:underline"
                >
                  Remove image
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 border-t pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-700">About page highlights</h3>
              <button
                type="button"
                onClick={() => addAboutItem('stats', { label: '', value: '' })}
                className="text-sm font-medium text-brand-600 hover:underline"
              >
                + Add highlight
              </button>
            </div>
            <div className="space-y-2">
              {about.stats.map((stat, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    aria-label={`Highlight ${index + 1} label`}
                    value={stat.label || ''}
                    onChange={(event) => updateAboutItem('stats', index, 'label', event.target.value)}
                    placeholder="Label"
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                  <input
                    aria-label={`Highlight ${index + 1} value`}
                    value={stat.value || ''}
                    onChange={(event) => updateAboutItem('stats', index, 'value', event.target.value)}
                    placeholder="Value"
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                  <button type="button" onClick={() => removeAboutItem('stats', index)} className="px-2 text-sm text-red-500 hover:underline">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t pt-5">
            <TextSetting label="Why Shop With Us heading" value={about.valuesHeading} onChange={(value) => updateAboutField('valuesHeading', value)} />
            <div className="mb-3 mt-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-700">Store values</h3>
              <button
                type="button"
                onClick={() => addAboutItem('values', { title: '', description: '' })}
                className="text-sm font-medium text-brand-600 hover:underline"
              >
                + Add value
              </button>
            </div>
            <div className="space-y-3">
              {about.values.map((value, index) => (
                <div key={index} className="grid gap-2 rounded-lg border border-gray-200 p-3 sm:grid-cols-[1fr_2fr_auto]">
                  <input
                    aria-label={`Store value ${index + 1} title`}
                    value={value.title || ''}
                    onChange={(event) => updateAboutItem('values', index, 'title', event.target.value)}
                    placeholder="Title"
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    aria-label={`Store value ${index + 1} description`}
                    rows={2}
                    value={value.description || ''}
                    onChange={(event) => updateAboutItem('values', index, 'description', event.target.value)}
                    placeholder="Description"
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                  <button type="button" onClick={() => removeAboutItem('values', index)} className="px-2 text-sm text-red-500 hover:underline">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
            <TextSetting label="Bottom heading" value={about.ctaHeading} onChange={(value) => updateAboutField('ctaHeading', value)} />
            <TextSetting label="Bottom description" value={about.ctaDescription} onChange={(value) => updateAboutField('ctaDescription', value)} multiline />
            <TextSetting label="Shop button text" value={about.shopButtonText} onChange={(value) => updateAboutField('shopButtonText', value)} />
            <TextSetting label="Contact button text" value={about.contactButtonText} onChange={(value) => updateAboutField('contactButtonText', value)} />
          </div>
        </section>
        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white transition-all hover:shadow-glow disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Storefront'}
        </button>
      </form>
    </div>
  );
}

function TextSetting({ label, value, onChange, multiline = false, rows = 3 }) {
  const className = 'w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500';
  return (
    <div>
      <label className="mb-1 block text-sm text-gray-600">{label}</label>
      {multiline ? (
        <textarea rows={rows} value={value || ''} onChange={(event) => onChange(event.target.value)} className={className} />
      ) : (
        <input value={value || ''} onChange={(event) => onChange(event.target.value)} className={className} />
      )}
    </div>
  );
}

function LinkEditor({ title, links, onAdd, onChange, onRemove }) {
  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
        <button type="button" onClick={onAdd} className="text-sm font-medium text-brand-600 hover:underline">
          + Add link
        </button>
      </div>
      <div className="space-y-2">
        {links.map((link, index) => (
          <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              aria-label={`${title} ${index + 1} label`}
              value={link.label}
              onChange={(event) => onChange(index, 'label', event.target.value)}
              placeholder="Label"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              aria-label={`${title} ${index + 1} path`}
              value={link.path}
              onChange={(event) => onChange(index, 'path', event.target.value)}
              placeholder="/products"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <button type="button" onClick={() => onRemove(index)} className="px-2 text-sm text-red-500 hover:underline">
              Remove
            </button>
          </div>
        ))}
        {links.length === 0 && <p className="text-xs text-gray-400">No links added.</p>}
      </div>
    </div>
  );
}
