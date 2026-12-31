import express from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';

const router = express.Router();

router.get('/', protect, requireOrgAdmin, getCategories);
router.post('/', protect, requireOrgAdmin, createCategory);
router.put('/:id', protect, requireOrgAdmin, updateCategory);
router.delete('/:id', protect, requireOrgAdmin, deleteCategory);

export default router;
