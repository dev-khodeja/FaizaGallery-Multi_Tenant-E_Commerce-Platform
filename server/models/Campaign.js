import mongoose from 'mongoose';
import slugify from 'slugify';

const campaignSchema = new mongoose.Schema(
  {
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 100 },
    eyebrow: { type: String, trim: true, maxlength: 100, default: '' },
    headline: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    heroImage: { type: String, trim: true, default: '' },
    body: { type: String, trim: true, maxlength: 12000, default: '' },
    ctaText: { type: String, trim: true, maxlength: 60, default: '' },
    ctaUrl: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    seoTitle: { type: String, trim: true, maxlength: 160, default: '' },
    seoDescription: { type: String, trim: true, maxlength: 320, default: '' },
  },
  { timestamps: true }
);

campaignSchema.index({ organization: 1, slug: 1 }, { unique: true });
campaignSchema.index({ organization: 1, status: 1, startsAt: 1, endsAt: 1 });

campaignSchema.pre('validate', function normalizeCampaignSlug(next) {
  this.slug = slugify(this.slug || this.title || '', { lower: true, strict: true });
  if (!this.slug) this.invalidate('slug', 'Campaign slug must contain at least one letter or number.');
  next();
});

const Campaign = mongoose.model('Campaign', campaignSchema);

export default Campaign;
