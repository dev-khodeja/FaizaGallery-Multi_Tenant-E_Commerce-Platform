import express from 'express';
import { getScopedOrganization, updateScopedOrganization } from '../controllers/organizationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';

// GET /api/organization — the current admin's own organization.
const router = express.Router();

router.get('/', protect, requireOrgAdmin, getScopedOrganization);
router.put('/', protect, requireOrgAdmin, updateScopedOrganization);

export default router;
