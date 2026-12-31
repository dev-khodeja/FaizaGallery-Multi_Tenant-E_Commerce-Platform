import Organization from '../models/Organization.js';

export const getScopedOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findById(req.scopedOrgId);
    if (!organization) return res.status(404).json({ message: 'Organization not found' });
    res.json(organization);
  } catch (error) {
    next(error);
  }
};

export const updateScopedOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findById(req.scopedOrgId);
    if (!organization) return res.status(404).json({ message: 'Organization not found' });

    const { name, logoUrl, tagline, contact, payment, about, storefront } = req.body;
    if (name !== undefined) organization.name = name;
    if (logoUrl !== undefined) organization.logoUrl = logoUrl;
    if (tagline !== undefined) organization.tagline = tagline;
    if (contact !== undefined) {
      if (contact.email !== undefined) organization.set('contact.email', contact.email);
      if (contact.phone !== undefined) organization.set('contact.phone', contact.phone);
      if (contact.address !== undefined) organization.set('contact.address', contact.address);
    }
    if (payment !== undefined) {
      if (payment.bkashNumber !== undefined) organization.set('payment.bkashNumber', payment.bkashNumber);
      if (payment.nagadNumber !== undefined) organization.set('payment.nagadNumber', payment.nagadNumber);
      if (payment.banglaQrUrl !== undefined) organization.set('payment.banglaQrUrl', payment.banglaQrUrl);
    }
    if (about !== undefined) {
      const editableFields = [
        'heroEyebrow',
        'heroTitle',
        'heroDescription',
        'storyHeading',
        'storyBody',
        'storyImage',
        'stats',
        'valuesHeading',
        'values',
        'ctaHeading',
        'ctaDescription',
        'shopButtonText',
        'contactButtonText',
      ];
      editableFields.forEach((field) => {
        if (about[field] !== undefined) organization.set(`about.${field}`, about[field]);
      });
    }
    if (storefront !== undefined) {
      const editableFields = ['announcement', 'navLinks', 'footerDescription', 'footerLinks', 'copyrightText'];
      if (storefront.socialLinks !== undefined) {
        const socialKeys = ['facebook', 'instagram', 'twitter', 'youtube', 'tiktok', 'whatsapp', 'linkedin'];
        const links = storefront.socialLinks && typeof storefront.socialLinks === 'object' ? storefront.socialLinks : {};
        for (const key of socialKeys) {
          if (links[key] === undefined) continue;
          const value = typeof links[key] === 'string' ? links[key].trim() : '';
          if (value && !/^https?:\/\//i.test(value)) {
            return res.status(400).json({ message: `${key} link must start with http:// or https://` });
          }
          organization.set(`storefront.socialLinks.${key}`, value);
        }
      }
      editableFields.forEach((field) => {
        if (storefront[field] !== undefined) {
          organization.set(`storefront.${field}`, storefront[field]);
        }
      });
    }

    await organization.save();
    res.json(organization);
  } catch (error) {
    next(error);
  }
};

export const listActiveOrganizations = async (req, res, next) => {
  try {
    const organizations = await Organization.find({ status: 'active' })
      .select('name slug logoUrl tagline theme')
      .sort('name');
    res.json(organizations);
  } catch (error) {
    next(error);
  }
};
