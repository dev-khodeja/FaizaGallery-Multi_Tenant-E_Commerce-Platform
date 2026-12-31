import Organization from '../models/Organization.js';

const DEFAULT_ORG_SLUG = process.env.DEFAULT_ORG_SLUG || 'bag-shop';

// Resolves the "current" organization for a plain customer-facing request (no org slug
// in the URL) — first by matching the request's hostname against Organization.domain
// (how a real deployment with a client's custom domain would work), then falling back to
// DEFAULT_ORG_SLUG so a single-domain dev/demo deployment always has one obvious "home"
// store, exactly like the old single-tenant site.
export const resolveCurrentOrg = async (req, res, next) => {
  try {
    const hostname = req.hostname;
    const [domainOrganization, defaultOrganization] = await Promise.all([
      hostname ? Organization.findOne({ domain: hostname, status: 'active' }).lean() : null,
      Organization.findOne({ slug: DEFAULT_ORG_SLUG, status: 'active' }).lean(),
    ]);
    const organization = domainOrganization || defaultOrganization;

    if (!organization) {
      return res.status(404).json({ message: 'Store not found' });
    }

    req.organization = organization;
    next();
  } catch (error) {
    next(error);
  }
};

// Resolves an Organization from an explicit :orgSlug route param — used for the
// /store/:orgSlug preview path (e.g. an admin previewing an org that isn't the current
// domain's default) and for the org-scoped public API prefix.
export const resolvePublicOrgBySlug = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ slug: req.params.orgSlug });
    if (!organization || organization.status !== 'active') {
      return res.status(404).json({ message: 'Store not found' });
    }
    req.organization = organization;
    next();
  } catch (error) {
    next(error);
  }
};

// Admin-console routes are pinned to the authenticated admin's own organization.
export const requireOrgAdmin = async (req, res, next) => {
  if (!req.user || req.user.role !== 'org_admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  req.scopedOrgId = req.user.organization.toString();
  next();
};

export const requireStoreCustomer = (req, res, next) => {
  if (
    !req.user ||
    req.user.role !== 'customer' ||
    req.user.organization?.toString() !== req.organization?._id?.toString()
  ) {
    return res.status(403).json({ message: 'Customer access is limited to the signed-in store account' });
  }
  next();
};
