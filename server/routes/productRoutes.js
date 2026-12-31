import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';

const router = express.Router();

router.get('/', protect, requireOrgAdmin, getProducts);
router.get('/:id', protect, requireOrgAdmin, getProductById);
router.post('/', protect, requireOrgAdmin, createProduct);
router.put('/:id', protect, requireOrgAdmin, updateProduct);
router.delete('/:id', protect, requireOrgAdmin, deleteProduct);

export default router;
