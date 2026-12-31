import express from 'express';
import { uploadImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { createRateLimiter } from '../middleware/securityMiddleware.js';

const router = express.Router();

router.post(
  '/',
  protect,
  requireOrgAdmin,
  createRateLimiter({ windowMs: 15 * 60 * 1000, limit: 25, message: 'Too many uploads. Please try again later.' }),
  upload.single('image'),
  uploadImage
);

export default router;
