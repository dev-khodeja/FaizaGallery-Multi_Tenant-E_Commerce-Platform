import { randomUUID } from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Production: set UPLOAD_DIR in .env, e.g.
// UPLOAD_DIR=/home/faizagallery/domains/faizagallery.com/public_html/uploads
// Local development: falls back to <project>/uploads
const uploadsDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');

// Upload errors are also written to this file so they are easy to read on shared hosting
const uploadErrorLog = path.join(__dirname, '..', 'upload-error.log');

const logUploadError = async (error) => {
  console.error('UPLOAD_ERROR:', error);
  try {
    await fs.appendFile(
      uploadErrorLog,
      `${new Date().toISOString()} dir=${uploadsDir} ${(error && error.stack) || error}\n`
    );
  } catch (_) {
    // ignore log write problems
  }
};

const imageExtension = (buffer) => {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return '.png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return '.jpg';
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) return '.webp';
  if (buffer.length >= 6 && ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))) return '.gif';
  return null;
};

export const uploadImage = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file provided' });
  }

  const extension = imageExtension(req.file.buffer);
  if (!extension) {
    return res.status(400).json({ message: 'Uploaded file is not a supported image' });
  }

  try {
    const filename = `${randomUUID()}${extension}`;
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), req.file.buffer, { flag: 'wx' });
    res.status(201).json({ path: `/uploads/${filename}` });
  } catch (error) {
    await logUploadError(error);
    next(error);
  }
};
