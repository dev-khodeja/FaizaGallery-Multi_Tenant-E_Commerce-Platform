import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { validatePasswordStrength } from '../utils/passwordValidator.js';
import { generateOtp } from '../utils/otp.js';
import sendEmail from '../utils/sendEmail.js';
import { randomUUID } from 'crypto';

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Admin-console auth only matches organization admins. Customer accounts live under the
// public org-scoped auth flow (see customerAuthController.js).
export const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || email.length > 254 || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), role: 'org_admin' });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    generateToken(res, user);
    res.json(user.toSafeObject());
  } catch (error) {
    next(error);
  }
};

export const logoutUser = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
  res.json({ message: 'Logged out successfully' });
};

export const getMe = async (req, res) => {
  res.json(req.user.toSafeObject());
};

export const updateProfile = async (req, res, next) => {
  try {
    if (req.body.name !== undefined && (typeof req.body.name !== 'string' || req.body.name.length > 80)) {
      return res.status(400).json({ message: 'Name must be 80 characters or fewer' });
    }
    if (
      req.body.email !== undefined &&
      (typeof req.body.email !== 'string' ||
        req.body.email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email.trim()))
    ) {
      return res.status(400).json({ message: 'A valid email is required' });
    }
    if (
      req.body.password !== undefined &&
      (typeof req.body.password !== 'string' || typeof req.body.currentPassword !== 'string')
    ) {
      return res.status(400).json({ message: 'Current and new passwords must be text' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = req.body.name ?? user.name;
    user.address = { ...user.address, ...(req.body.address || {}) };
    user.billingAddress = { ...user.billingAddress, ...(req.body.billingAddress || {}) };

    const emailChanged = req.body.email && req.body.email.trim().toLowerCase() !== user.email;
    const passwordChanged = Boolean(req.body.password);

    if (user.role === 'org_admin' && (emailChanged || passwordChanged)) {
      if (typeof req.body.currentPassword !== 'string' || !(await user.matchPassword(req.body.currentPassword))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
    }

    if (emailChanged) {
      user.email = req.body.email.trim().toLowerCase();
    }

    if (passwordChanged) {
      if (user.role !== 'org_admin' && (!req.body.currentPassword || !(await user.matchPassword(req.body.currentPassword)))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      const { valid, errors } = validatePasswordStrength(req.body.password);
      if (!valid) {
        return res.status(400).json({ message: 'Password does not meet strength requirements', errors });
      }
      user.password = req.body.password;
    }

    const updated = await user.save();
    if (passwordChanged) generateToken(res, updated);
    res.json(updated.toSafeObject());
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string' || !email.trim()) return res.status(400).json({ message: 'Valid email is required' });

    const genericMessage = { message: 'If an account exists for that email, an OTP has been sent.' };

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      role: 'org_admin',
    }).select('+resetOtpCreatedAt');
    if (!user) return res.json(genericMessage);

    if (user.resetOtpCreatedAt && Date.now() - user.resetOtpCreatedAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
      return res.status(429).json({ message: 'Please wait a moment before requesting another OTP.' });
    }

    const otp = generateOtp();
    user.resetOtpHash = await bcrypt.hash(otp, 10);
    user.resetOtpExpires = new Date(Date.now() + OTP_TTL_MS);
    user.resetOtpCreatedAt = new Date();
    user.resetTokenNonce = undefined;
    await user.save();

    try {
      await sendEmail({
        to: user.email,
        subject: 'Your FaizaGallery admin password reset code',
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>Your password reset code is:</p><h2 style="letter-spacing:4px">${otp}</h2><p>This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>`,
      });
    } catch (emailError) {
      // Let the user request a new code straight away instead of waiting out the cooldown
      user.resetOtpHash = undefined;
      user.resetOtpExpires = undefined;
      user.resetOtpCreatedAt = undefined;
      await user.save();
      return res
        .status(503)
        .json({ message: 'We could not send the email right now. Please try again in a few minutes.' });
    }

    res.json(genericMessage);
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (typeof email !== 'string' || typeof otp !== 'string' || !email.trim() || !otp.trim()) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      role: 'org_admin',
    }).select('+resetOtpHash +resetOtpExpires');
    if (!user || !user.resetOtpHash || !user.resetOtpExpires || user.resetOtpExpires.getTime() < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const match = await bcrypt.compare(otp, user.resetOtpHash);
    if (!match) return res.status(400).json({ message: 'Invalid or expired OTP' });

    const resetTokenNonce = randomUUID();
    user.resetOtpHash = undefined;
    user.resetOtpExpires = undefined;
    user.resetOtpCreatedAt = undefined;
    user.resetTokenNonce = resetTokenNonce;
    await user.save();

    const resetToken = jwt.sign({ userId: user._id, purpose: 'admin-reset', jti: resetTokenNonce }, process.env.JWT_SECRET, {
      expiresIn: '10m',
      algorithm: 'HS256',
    });

    res.json({ resetToken });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (!resetToken || !newPassword) {
      return res.status(400).json({ message: 'Reset token and new password are required' });
    }

    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
      return res.status(400).json({ message: 'Invalid or expired reset session. Please request a new OTP.' });
    }
    if (decoded.purpose !== 'admin-reset') {
      return res.status(400).json({ message: 'Invalid reset session' });
    }

    const { valid, errors } = validatePasswordStrength(newPassword);
    if (!valid) {
      return res.status(400).json({ message: 'Password does not meet strength requirements', errors });
    }

    const user = await User.findById(decoded.userId).select('+resetTokenNonce');
    if (!user || user.role !== 'org_admin' || user.resetTokenNonce !== decoded.jti) {
      return res.status(400).json({ message: 'Invalid or expired reset session. Please request a new OTP.' });
    }

    user.password = newPassword;
    user.resetTokenNonce = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
};
