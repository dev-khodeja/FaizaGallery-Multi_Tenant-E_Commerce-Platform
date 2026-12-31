import express from 'express';
import { getAllOrders, updateOrderPayment, updateOrderStatus } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';

// Customer-facing order routes (create/mine/detail) live under
// /api/public/:orgSlug/orders — see routes/publicRoutes.js.
const router = express.Router();

router.get('/admin/all', protect, requireOrgAdmin, getAllOrders);
router.put('/:id/status', protect, requireOrgAdmin, updateOrderStatus);
router.put('/:id/payment', protect, requireOrgAdmin, updateOrderPayment);

export default router;
