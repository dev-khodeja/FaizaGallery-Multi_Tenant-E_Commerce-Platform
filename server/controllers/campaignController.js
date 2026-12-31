import mongoose from 'mongoose';
import Campaign from '../models/Campaign.js';

const campaignFields = [
  'title',
  'slug',
  'eyebrow',
  'headline',
  'description',
  'heroImage',
  'body',
  'ctaText',
  'ctaUrl',
  'status',
  'startsAt',
  'endsAt',
  'seoTitle',
  'seoDescription',
];

const sanitizeCampaignInput = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('Campaign data must be an object.');
    error.statusCode = 400;
    throw error;
  }
  const campaign = {};
  campaignFields.forEach((field) => {
    if (body[field] !== undefined) {
      if (['startsAt', 'endsAt'].includes(field)) {
        if (body[field] !== null && typeof body[field] !== 'string') {
          const error = new Error(`${field} must be a date string.`);
          error.statusCode = 400;
          throw error;
        }
      } else if (typeof body[field] !== 'string') {
        const error = new Error(`${field} must be text.`);
        error.statusCode = 400;
        throw error;
      }
      campaign[field] = body[field];
    }
  });
  if (campaign.ctaUrl) {
    const isSafeRelativeUrl = campaign.ctaUrl.startsWith('/') && !campaign.ctaUrl.startsWith('//');
    let isHttpsUrl = false;
    try {
      isHttpsUrl = new URL(campaign.ctaUrl).protocol === 'https:';
    } catch {
      isHttpsUrl = false;
    }
    if (!isSafeRelativeUrl && !isHttpsUrl) {
      const error = new Error('Call-to-action URL must be a site path or an HTTPS URL.');
      error.statusCode = 400;
      throw error;
    }
  }
  if (campaign.startsAt === '') campaign.startsAt = null;
  if (campaign.endsAt === '') campaign.endsAt = null;
  const startsAt = campaign.startsAt && new Date(campaign.startsAt);
  const endsAt = campaign.endsAt && new Date(campaign.endsAt);
  if ((startsAt && Number.isNaN(startsAt.getTime())) || (endsAt && Number.isNaN(endsAt.getTime()))) {
    const error = new Error('Campaign schedule contains an invalid date.');
    error.statusCode = 400;
    throw error;
  }
  if (startsAt && endsAt && endsAt <= startsAt) {
    const error = new Error('Campaign end time must be later than its start time.');
    error.statusCode = 400;
    throw error;
  }
  return campaign;
};

const publicCampaignProjection = (campaign) => ({
  title: campaign.title,
  slug: campaign.slug,
  eyebrow: campaign.eyebrow,
  headline: campaign.headline,
  description: campaign.description,
  heroImage: campaign.heroImage,
  body: campaign.body,
  ctaText: campaign.ctaText,
  ctaUrl: campaign.ctaUrl,
  seoTitle: campaign.seoTitle,
  seoDescription: campaign.seoDescription,
});

export const getCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.find({ organization: req.scopedOrgId }).sort('-updatedAt').lean();
    res.json(campaigns);
  } catch (error) {
    next(error);
  }
};

export const createCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.create({
      ...sanitizeCampaignInput(req.body),
      organization: req.scopedOrgId,
    });
    res.status(201).json(campaign);
  } catch (error) {
    next(error);
  }
};

export const updateCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });

    Object.assign(campaign, sanitizeCampaignInput(req.body));
    await campaign.save();
    res.json(campaign);
  } catch (error) {
    next(error);
  }
};

export const deleteCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOneAndDelete({ _id: req.params.id, organization: req.scopedOrgId });
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    res.json({ message: 'Campaign deleted' });
  } catch (error) {
    next(error);
  }
};

export const getPublicCampaign = async (req, res, next) => {
  try {
    const now = new Date();
    const campaign = await Campaign.findOne({
      organization: req.organization._id,
      slug: req.params.slug,
      status: 'published',
      $and: [
        { $or: [{ startsAt: null }, { startsAt: mongoose.trusted({ $lte: now }) }] },
        { $or: [{ endsAt: null }, { endsAt: mongoose.trusted({ $gt: now }) }] },
      ],
    }).lean();

    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    res.json(publicCampaignProjection(campaign));
  } catch (error) {
    next(error);
  }
};
