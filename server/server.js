import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { createOriginGuard, createRateLimiter } from './middleware/securityMiddleware.js';
import { resolveCurrentOrg, resolvePublicOrgBySlug } from './middleware/tenantMiddleware.js';
import { listActiveOrganizations } from './controllers/organizationController.js';
import { ensureSeedData } from './seed/seed.js';

import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import exchangeRoutes from './routes/exchangeRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import sectionRoutes from './routes/sectionRoutes.js';
import orgSelfRoutes from './routes/orgSelfRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import campaignRoutes from './routes/campaignRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---------- Crash logger (writes to crash.log next to this file) ----------
const crashLogFile = path.join(__dirname, 'crash.log');
const logCrash = (type, err) => {
  try {
    fs.appendFileSync(
      crashLogFile,
      `${new Date().toISOString()} ${type}: ${(err && err.stack) || err}\n`
    );
  } catch (_) {
    // ignore file write problems
  }
  console.error(type, err);
};

process.on('uncaughtException', (err) => logCrash('UNCAUGHT', err));
process.on('unhandledRejection', (err) => logCrash('UNHANDLED', err));

// ---------- Environment checks ----------
try {
  if (!process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32)) {
    throw new Error('JWT_SECRET must be configured and contain at least 32 characters in production.');
  }
} catch (error) {
  logCrash('ENV_JWT_SECRET', error);
  throw error;
}

mongoose.set('sanitizeFilter', true);

const allowedOrigins = new Set(
  (process.env.CLIENT_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173'))
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)
);
if (allowedOrigins.size === 0) {
  const error = new Error('CLIENT_URL must list the allowed frontend origin(s) in production.');
  logCrash('ENV_CLIENT_URL', error);
  throw error;
}

// ---------- Server ----------
const startServer = async () => {
  await connectDB();
  console.log('DB connected');

  const app = express();

  // Behind LiteSpeed/Passenger: use the real visitor IP (needed for rate limiting)
  app.set('trust proxy', 1);

  // Log every 403 / 5xx so the cause is visible in crash.log
  app.use((req, res, next) => {
    res.on('finish', () => {
      if (res.statusCode === 403 || res.statusCode >= 500) {
        logCrash(
          `HTTP_${res.statusCode}`,
          `${req.method} ${req.originalUrl} host=${req.headers.host} origin=${req.headers.origin || '-'} referer=${req.headers.referer || '-'}`
        );
      }
    });
    next();
  });

  const seedReady = ensureSeedData();
  seedReady
    .then(() => console.log('Seed finished'))
    .catch((error) => {
      logCrash('SEED_FAILED', error);
      process.exitCode = 1;
    });

  app.disable('x-powered-by');

  // API responses are live data: never cache them in the browser or in LiteSpeed
  app.use('/api', (req, res, next) => {
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-LiteSpeed-Cache-Control': 'no-cache',
    });
    next();
  });
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(createOriginGuard(allowedOrigins));
  app.use(
    cors({
      origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use((req, res, next) => {
    if (Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Request body must be a JSON object' });
    }
    next();
  });
  app.use('/uploads', express.static(process.env.UPLOAD_DIR || path.join(__dirname, 'uploads')));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.use('/api', createRateLimiter({ windowMs: 60_000, limit: 300, message: 'Too many requests' }));
  app.get(
    '/api/storefronts',
    createRateLimiter({ windowMs: 60_000, limit: 60, message: 'Too many requests' }),
    listActiveOrganizations
  );

  // Organization-admin console API
  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/exchanges', exchangeRoutes);
  app.use('/api/uploads', uploadRoutes);
  app.use('/api/sections', sectionRoutes);
  app.use('/api/organization', orgSelfRoutes);
  app.use('/api/campaigns', campaignRoutes);
  app.use('/api/contact-messages', contactRoutes);

  // Public storefront API. /api/store resolves the "current" org for this deployment
  // (by hostname, falling back to DEFAULT_ORG_SLUG) - this is what the plain customer-facing
  // site (/, /products, /cart, ...) talks to. /api/public/:orgSlug is a distinct,
  // explicit-org path used only for previewing a specific org (e.g. an admin previewing an
  // org from the console) - kept on its own prefix so the two never overlap.
  app.use(
    '/api/store',
    createRateLimiter({ windowMs: 60_000, limit: 180, message: 'Too many requests' }),
    resolveCurrentOrg,
    publicRoutes
  );
  app.use(
    '/api/public/:orgSlug',
    createRateLimiter({ windowMs: 60_000, limit: 180, message: 'Too many requests' }),
    resolvePublicOrgBySlug,
    publicRoutes
  );

  app.use(notFound);
  app.use(errorHandler);

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () =>
    console.log(`Server running on port ${PORT} (store data is preparing in the background)`)
  );
};

startServer().catch((error) => {
  logCrash('STARTUP_FAILED', error);
  process.exitCode = 1;
});
