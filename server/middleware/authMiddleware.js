import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!decoded.userId || !Number.isInteger(decoded.tokenVersion)) {
      return res.status(401).json({ message: 'Not authorized, invalid token' });
    }
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Not authorized, invalid token' });
    }
    return next(error);
  }
};

// Public storefront actions can use the signed-in customer when available, but
// must also work for guests. Invalid credentials are still rejected so a
// malformed cookie cannot silently change the request identity.
export const optionalProtect = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!decoded.userId || !Number.isInteger(decoded.tokenVersion)) {
      return res.status(401).json({ message: 'Not authorized, invalid token' });
    }
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Not authorized, invalid token' });
    }
    return next(error);
  }
};
