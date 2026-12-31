import express from 'express';
import {
  loginAdmin,
  logoutUser,
  getMe,
  updateProfile,
  forgotPassword,
  verifyOtp,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireOrgAdmin } from '../middleware/tenantMiddleware.js';
import { createRateLimiter } from '../middleware/securityMiddleware.js';

// Admin-console auth is for organization admins. Customer auth lives under
// /api/public/:orgSlug/auth — see routes/publicRoutes.js.
const router = express.Router();
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: 'Too many sign-in attempts. Please try again later.',
});
const recoveryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  message: 'Too many recovery attempts. Please try again later.',
});

router.post('/login', loginLimiter, loginAdmin);
router.post('/logout', logoutUser);
router.get('/me', protect, requireOrgAdmin, getMe);
router.put('/me', protect, requireOrgAdmin, updateProfile);
router.post('/forgot-password', recoveryLimiter, forgotPassword);
router.post('/verify-otp', recoveryLimiter, verifyOtp);
router.post('/reset-password', recoveryLimiter, resetPassword);

export default router;
