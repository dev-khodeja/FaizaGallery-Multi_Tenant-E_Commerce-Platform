import express from 'express';
import { getAllExchanges, updateExchangeStatus } from '../controllers/exchangeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';

// Customer-facing exchange routes (create/mine) live under
// /api/public/:orgSlug/exchanges — see routes/publicRoutes.js.
const router = express.Router();

router.get('/admin/all', protect, requireOrgAdmin, getAllExchanges);
router.put('/:id/status', protect, requireOrgAdmin, updateExchangeStatus);

export default router;
