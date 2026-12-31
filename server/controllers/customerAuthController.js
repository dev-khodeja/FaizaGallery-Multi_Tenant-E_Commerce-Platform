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

// Customer accounts are scoped to the organization resolved from the :orgSlug route param
// (req.organization, set by resolvePublicOrg). The same email can hold separate customer
// accounts at different stores.
export const registerCustomer = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      name.length > 80 ||
      !email.trim() ||
      email.length > 254 ||
      !email.includes('@') ||
      !password
    ) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const { valid, errors } = validatePasswordStrength(password);
    if (!valid) {
      return res.status(400).json({ message: 'Password does not meet strength requirements', errors });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail, organization: req.organization._id });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'customer',
      organization: req.organization._id,
    });
    generateToken(res, user);

    res.status(201).json(user.toSafeObject());
  } catch (error) {
    next(error);
  }
};

export const loginCustomer = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || email.length > 254 || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      organization: req.organization._id,
      role: 'customer',
    });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    generateToken(res, user);
    res.json(user.toSafeObject());
  } catch (error) {
    next(error);
  }
};

export const logoutCustomer = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
  res.json({ message: 'Logged out successfully' });
};

export const getCustomerMe = async (req, res) => {
  res.json(req.user.toSafeObject());
};

export const updateCustomerProfile = async (req, res, next) => {
  try {
    if (req.body.name !== undefined && (typeof req.body.name !== 'string' || req.body.name.length > 80)) {
      return res.status(400).json({ message: 'Name must be 80 characters or fewer' });
    }
    if (
      req.body.email !== undefined &&
      (typeof req.body.email !== 'string' || req.body.email.length > 254 || !req.body.email.includes('@'))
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

    if (req.body.email && req.body.email.trim().toLowerCase() !== user.email) {
      user.email = req.body.email.trim().toLowerCase();
    }

    if (req.body.password) {
      if (!req.body.currentPassword || !(await user.matchPassword(req.body.currentPassword))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      const { valid, errors } = validatePasswordStrength(req.body.password);
      if (!valid) {
        return res.status(400).json({ message: 'Password does not meet strength requirements', errors });
      }
      user.password = req.body.password;
    }

    const updated = await user.save();
    if (req.body.password) generateToken(res, updated);
    res.json(updated.toSafeObject());
  } catch (error) {
    next(error);
  }
};

export const forgotCustomerPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string' || !email.trim()) return res.status(400).json({ message: 'Valid email is required' });

    const genericMessage = { message: 'If an account exists for that email, an OTP has been sent.' };

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      organization: req.organization._id,
      role: 'customer',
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
        subject: `Your ${req.organization.name} password reset code`,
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

export const verifyCustomerOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (typeof email !== 'string' || typeof otp !== 'string' || !email.trim() || !otp.trim()) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      organization: req.organization._id,
      role: 'customer',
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

    const resetToken = jwt.sign(
      {
        userId: user._id,
        organizationId: req.organization._id.toString(),
        purpose: 'customer-reset',
        jti: resetTokenNonce,
      },
      process.env.JWT_SECRET,
      {
      expiresIn: '10m',
        algorithm: 'HS256',
      }
    );

    res.json({ resetToken });
  } catch (error) {
    next(error);
  }
};

export const resetCustomerPassword = async (req, res, next) => {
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
    if (decoded.purpose !== 'customer-reset' || decoded.organizationId !== req.organization._id.toString()) {
      return res.status(400).json({ message: 'Invalid reset session' });
    }

    const { valid, errors } = validatePasswordStrength(newPassword);
    if (!valid) {
      return res.status(400).json({ message: 'Password does not meet strength requirements', errors });
    }

    const user = await User.findOne({
      _id: decoded.userId,
      organization: req.organization._id,
      role: 'customer',
    }).select('+resetTokenNonce');
    if (!user || user.resetTokenNonce !== decoded.jti) {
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
