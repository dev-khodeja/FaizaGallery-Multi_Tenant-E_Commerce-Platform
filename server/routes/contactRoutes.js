import express from 'express';
import { getContactMessages, updateContactMessageReadStatus } from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';

const router = express.Router();

router.use(protect, requireOrgAdmin);
router.get('/', getContactMessages);
router.put('/:id/read-status', updateContactMessageReadStatus);

export default router;
