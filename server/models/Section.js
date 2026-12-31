import mongoose from 'mongoose';

export const SECTION_TYPES = [
  'hero',
  'categoryGrid',
  'productGrid',
  'banner',
  'richText',
  'testimonials',
  'newsletter',
];

export const SECTION_PAGES = ['home', 'about', 'contact'];

const sectionSchema = new mongoose.Schema(
  {
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    page: { type: String, enum: SECTION_PAGES, default: 'home' },
    type: { type: String, enum: SECTION_TYPES, required: true },
    order: { type: Number, required: true, default: 0 },
    isActive: { type: Boolean, default: true },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

sectionSchema.index({ organization: 1, page: 1, order: 1 });

const Section = mongoose.model('Section', sectionSchema);

export default Section;
