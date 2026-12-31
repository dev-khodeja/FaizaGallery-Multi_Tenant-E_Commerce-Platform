// Shared registry describing every CMS section type: what it's called, its default
// content, and the field schema used to render a generic edit form for it. Both the
// storefront renderer (components/sections/SectionRenderer.jsx) and the admin builder
// (pages/admin/AdminSections.jsx) read from this single source of truth.

export const SECTION_REGISTRY = {
  hero: {
    label: 'Hero Image Carousel',
    description: 'Full-width image carousel. Upload and reorder images for the homepage hero.',
    defaultContent: {
      items: [{ image: '' }],
    },
    fields: [],
    hasItems: true,
    itemFields: [{ key: 'image', label: 'Slide image', type: 'image' }],
    defaultItem: { image: '' },
  },
  categoryGrid: {
    label: 'Category Grid',
    description: "Grid of the store's categories.",
    defaultContent: { heading: 'Shop by Category', subheading: '', limit: 8 },
    fields: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'subheading', label: 'Subheading (optional)', type: 'text' },
      { key: 'limit', label: 'Max categories to show', type: 'number' },
    ],
  },
  productGrid: {
    label: 'Product Grid',
    description: 'Grid of products, newest first.',
    defaultContent: { heading: 'New Arrivals', subheading: '', source: 'newest', limit: 8 },
    fields: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'subheading', label: 'Subheading (optional)', type: 'text' },
      { key: 'limit', label: 'Max products to show', type: 'number' },
    ],
  },
  banner: {
    label: 'Promo Banner',
    description: 'Slim full-width strip for a promo message with an optional link.',
    defaultContent: { text: 'Free delivery on orders over ৳2000', ctaText: '', ctaLink: '' },
    fields: [
      { key: 'text', label: 'Message', type: 'text' },
      { key: 'ctaText', label: 'Link text (optional)', type: 'text' },
      { key: 'ctaLink', label: 'Link URL (optional)', type: 'text' },
    ],
  },
  richText: {
    label: 'Rich Text',
    description: 'A heading with free-form paragraph text (e.g. story, announcement).',
    defaultContent: { heading: 'Heading', body: 'Write your content here.' },
    fields: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'body', label: 'Body text (blank line = new paragraph)', type: 'textarea', rows: 6 },
    ],
  },
  testimonials: {
    label: 'Testimonials',
    description: 'Customer quotes with a name, role, and star rating.',
    defaultContent: {
      heading: 'What our customers say',
      items: [{ name: 'Customer Name', role: 'Verified buyer', quote: 'Great experience shopping here.', rating: 5 }],
    },
    fields: [{ key: 'heading', label: 'Heading', type: 'text' }],
    hasItems: true,
    itemFields: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'role', label: 'Role / label', type: 'text' },
      { key: 'quote', label: 'Quote', type: 'textarea' },
      { key: 'rating', label: 'Rating (1-5)', type: 'number' },
    ],
    defaultItem: { name: '', role: 'Verified buyer', quote: '', rating: 5 },
  },
  newsletter: {
    label: 'Newsletter Signup',
    description: 'Simple email capture banner.',
    defaultContent: { heading: 'Get updates', subtext: 'Join our list for new arrivals and offers.' },
    fields: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'subtext', label: 'Subtext', type: 'text' },
    ],
  },
};

export const SECTION_TYPES = Object.keys(SECTION_REGISTRY);
