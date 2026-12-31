import mongoose from 'mongoose';
import slugify from 'slugify';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    // Optional custom hostname (e.g. "shop.aclient.com") this org should resolve on in
    // production. When absent, the org can still be reached via DEFAULT_ORG_SLUG or the
    // /store/:orgSlug preview path (see tenantMiddleware.resolvePublicOrg).
    domain: { type: String, default: '', trim: true, lowercase: true },
    logoUrl: { type: String, default: '' },
    tagline: { type: String, default: '' },
    theme: {
      primary: { type: String, default: '99 102 241' }, // "R G B" space-separated, indigo-500
      secondary: { type: String, default: '236 72 153' }, // pink-500
    },
    contact: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      address: { type: String, default: '' },
    },
    payment: {
      bkashNumber: { type: String, default: '01302824919', trim: true },
      nagadNumber: { type: String, default: '01302824919', trim: true },
      banglaQrUrl: { type: String, default: '' },
    },
    about: {
      heroEyebrow: { type: String, default: 'About FaizaGallery' },
      heroTitle: { type: String, default: 'Making everyday style simple, honest and reliable.' },
      heroDescription: { type: String, default: '' },
      storyHeading: { type: String, default: 'Our Story' },
      storyBody: {
        type: String,
        default:
          'What began as a small venture has grown into a clothing brand for everyday life. We bring together comfortable styles, thoughtful details, and fair prices.\n\nOur team works to find pieces you will love wearing, with helpful service that treats every customer like family.',
      },
      storyImage: { type: String, default: '' },
      stats: {
        type: [{ label: { type: String, trim: true }, value: { type: String, trim: true } }],
        default: [
          { label: 'Happy Customers', value: '25K+' },
          { label: 'Products Listed', value: '1,200+' },
          { label: 'Cities Delivered', value: '64' },
          { label: 'Years of Service', value: '5+' },
        ],
      },
      valuesHeading: { type: String, default: 'Why Shop With Us' },
      values: {
        type: [
          {
            title: { type: String, trim: true },
            description: { type: String, trim: true },
          },
        ],
        default: [
          { title: 'Quality First', description: 'Every piece is selected with comfort, quality, and value in mind.' },
          { title: 'Fast Delivery', description: 'We partner with trusted couriers to get your order to you quickly.' },
          { title: 'Easy Exchanges', description: 'Need a different size? Our exchange process is simple and hassle-free.' },
          { title: 'Here to Help', description: 'Our team is ready to help you find the right look and fit.' },
        ],
      },
      ctaHeading: { type: String, default: 'Ready to explore?' },
      ctaDescription: { type: String, default: 'Browse our latest styles, or reach out if you have questions.' },
      shopButtonText: { type: String, default: 'Shop Now' },
      contactButtonText: { type: String, default: 'Contact Us' },
    },
    storefront: {
      announcement: { type: String, default: 'Free delivery on orders over ৳2000' },
      navLinks: {
        type: [{ label: { type: String, trim: true }, path: { type: String, trim: true } }],
        default: [
          { label: 'Home', path: '/' },
          { label: 'About', path: '/about' },
          { label: 'Contact', path: '/contact' },
        ],
      },
      footerDescription: { type: String, default: '' },
      footerLinks: {
        type: [{ label: { type: String, trim: true }, path: { type: String, trim: true } }],
        default: [
          { label: 'Shop', path: '/products' },
          { label: 'Track Order', path: '/orders' },
          { label: 'Privacy Policy', path: '/privacy-policy' },
          { label: 'Refund Policy', path: '/refund-policy' },
          { label: 'Cookie Policy', path: '/cookie-policy' },
        ],
      },
      copyrightText: { type: String, default: 'All rights reserved.' },
      socialLinks: {
        facebook: { type: String, trim: true, default: 'https://www.facebook.com/profile.php?id=100064757197254' },
        instagram: { type: String, trim: true, default: '' },
        twitter: { type: String, trim: true, default: '' },
        youtube: { type: String, trim: true, default: '' },
        tiktok: { type: String, trim: true, default: '' },
        whatsapp: { type: String, trim: true, default: '' },
        linkedin: { type: String, trim: true, default: '' },
      },
    },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  },
  { timestamps: true }
);

organizationSchema.pre('validate', function setSlug(next) {
  if (!this.slug && this.name) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  } else if (this.slug) {
    this.slug = slugify(this.slug, { lower: true, strict: true });
  }
  next();
});

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;
