import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

export const createRateLimiter = ({ windowMs, limit, message }) => {
  const limiter = rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message },
    keyGenerator: (req) => ipKeyGenerator(req.ip || req.socket?.remoteAddress || 'unknown'),
  });
  return limiter;
};

export const createOriginGuard = (allowedOrigins) => (req, res, next) => {
  const origin = req.get('origin');
  const fetchSite = req.get('sec-fetch-site');
  const changesState = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);

  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ message: 'Request origin is not allowed' });
  }
  if (changesState && fetchSite === 'cross-site') {
    return res.status(403).json({ message: 'Cross-site state-changing requests are not allowed' });
  }

  next();
};
