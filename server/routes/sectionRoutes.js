import express from 'express';
import {
  getSections,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
} from '../controllers/sectionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';

// Admin routes are automatically scoped to the authenticated admin's organization.
const router = express.Router();

router.get('/', protect, requireOrgAdmin, getSections);
router.post('/', protect, requireOrgAdmin, createSection);
router.put('/reorder', protect, requireOrgAdmin, reorderSections);
router.put('/:id', protect, requireOrgAdmin, updateSection);
router.delete('/:id', protect, requireOrgAdmin, deleteSection);

export default router;
