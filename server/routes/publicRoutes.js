import express from 'express';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';
import { requireStoreCustomer } from '../middleware/tenantMiddleware.js';
import {
  registerCustomer,
  loginCustomer,
  logoutCustomer,
  getCustomerMe,
  updateCustomerProfile,
  forgotCustomerPassword,
  verifyCustomerOtp,
  resetCustomerPassword,
} from '../controllers/customerAuthController.js';
import { getPublicCategories, getPublicCategoryBySlug } from '../controllers/categoryController.js';
import { getPublicProducts, getPublicProductById } from '../controllers/productController.js';
import { getPublicSections } from '../controllers/sectionController.js';
import { createOrder, getMyOrders, getMyOrderById } from '../controllers/orderController.js';
import { createExchangeRequest, getMyExchanges } from '../controllers/exchangeController.js';
import { submitContactForm } from '../controllers/contactController.js';
import { getPublicCampaign } from '../controllers/campaignController.js';
import { createRateLimiter } from '../middleware/securityMiddleware.js';

// Mounted at /api/public/:orgSlug — req.organization is already set by resolvePublicOrg
// (applied where this router is mounted in server.js) for every route below.
const router = express.Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  message: 'Too many authentication attempts. Please try again later.',
});
const recoveryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  message: 'Too many recovery attempts. Please try again later.',
});
const contactLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: 'Too many messages sent. Please try again later.',
});

router.get('/organization', (req, res) => res.json(req.organization));

router.get('/categories', getPublicCategories);
router.get('/categories/:slug', getPublicCategoryBySlug);

router.get('/products', getPublicProducts);
router.get('/products/:id', getPublicProductById);

router.get('/sections', getPublicSections);
router.get('/campaigns/:slug', getPublicCampaign);

router.post('/auth/register', authLimiter, registerCustomer);
router.post('/auth/login', authLimiter, loginCustomer);
router.post('/auth/logout', logoutCustomer);
// Called on every page load. Visitors who are not a customer of this store (guests, or an
// admin signed in on the same browser) get a plain `null` instead of a 401/403 error, so
// normal browsing never produces error responses (hosting firewalls count those).
router.get('/auth/me', optionalProtect, (req, res) => {
  const user = req.user;
  if (
    !user ||
    user.role !== 'customer' ||
    user.organization?.toString() !== req.organization?._id?.toString()
  ) {
    return res.json(null);
  }
  return getCustomerMe(req, res);
});
router.put('/auth/me', protect, requireStoreCustomer, updateCustomerProfile);
router.post('/auth/forgot-password', recoveryLimiter, forgotCustomerPassword);
router.post('/auth/verify-otp', recoveryLimiter, verifyCustomerOtp);
router.post('/auth/reset-password', recoveryLimiter, resetCustomerPassword);

router.post('/orders', optionalProtect, createOrder);
router.get('/orders/mine', protect, requireStoreCustomer, getMyOrders);
router.get('/orders/:id', protect, requireStoreCustomer, getMyOrderById);

router.post('/exchanges', protect, requireStoreCustomer, createExchangeRequest);
router.get('/exchanges/mine', protect, requireStoreCustomer, getMyExchanges);

router.post('/contact', contactLimiter, submitContactForm);

export default router;
