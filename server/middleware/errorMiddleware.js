import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const errorLogFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'error.log');

const logServerError = (err, req, statusCode) => {
  try {
    fs.appendFileSync(
      errorLogFile,
      `${new Date().toISOString()} ${statusCode} ${req.method} ${req.originalUrl} ${(err && err.stack) || err}\n`
    );
  } catch (_) {
    // ignore log write problems
  }
};

export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;

  if (err.name === 'MulterError') {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image file must be 5 MB or smaller' : 'Invalid image upload';
  }

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
  }

  if (err.code === 11000) {
    statusCode = 400;
    const keys = Object.keys(err.keyValue || {});
    const field = keys.find((k) => k !== 'organization') || keys[0];
    message = `${field ? field.charAt(0).toUpperCase() + field.slice(1) : 'Field'} already in use`;
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  if (statusCode >= 500) logServerError(err, req, statusCode);

  if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
