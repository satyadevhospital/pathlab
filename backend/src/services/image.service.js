import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import streamifier from 'streamifier';
import { cloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';

const MAX_DIMENSION = 2000; // px, longest side
const JPEG_QUALITY = 78;

const UPLOADS_ROOT = path.resolve('uploads');
const LOCAL_PUBLIC_ID_PREFIX = 'local:';

// Cloudinary isn't wired up until real credentials are supplied - fall back to saving
// on local disk so the app is fully testable without signing up for anything first.
// TODO: once CLOUDINARY_* env vars are set to real values, this fallback stops being
// used automatically - no code changes needed.
function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  return Boolean(cloudName && apiKey && apiSecret && cloudName !== 'replace_me');
}

// Downscale + re-encode as JPEG before it ever leaves our server, so we don't pay to
// store/transfer full-resolution camera photos (often 4000px+ / 5-10MB each).
async function compress(buffer) {
  return sharp(buffer)
    .rotate() // respect EXIF orientation, then strip it
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toBuffer();
}

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}

async function saveBufferLocally(buffer, { userId, reportId }) {
  const relativeDir = path.join(userId, reportId);
  const fileName = `${crypto.randomUUID()}.jpg`;
  const absoluteDir = path.join(UPLOADS_ROOT, relativeDir);
  await fs.mkdir(absoluteDir, { recursive: true });
  await fs.writeFile(path.join(absoluteDir, fileName), buffer);

  const relativePath = path.join(relativeDir, fileName).split(path.sep).join('/');
  return {
    imageUrl: `${env.publicBaseUrl}/uploads/${relativePath}`,
    publicId: `${LOCAL_PUBLIC_ID_PREFIX}${relativePath}`,
  };
}

// Compresses an uploaded image and stores it (Cloudinary if configured, otherwise local
// disk), returning what we persist in the ReportImage row.
export async function processAndStoreReportImage(file, { userId, reportId }) {
  const compressed = await compress(file.buffer);

  if (isCloudinaryConfigured()) {
    const result = await uploadBufferToCloudinary(compressed, `lab-reports/${userId}/${reportId}`);
    return { imageUrl: result.secure_url, publicId: result.public_id };
  }

  return saveBufferLocally(compressed, { userId, reportId });
}

export async function deleteStoredImage(publicId) {
  if (!publicId) return;

  if (publicId.startsWith(LOCAL_PUBLIC_ID_PREFIX)) {
    const relativePath = publicId.slice(LOCAL_PUBLIC_ID_PREFIX.length);
    await fs.rm(path.join(UPLOADS_ROOT, relativePath), { force: true });
    return;
  }

  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
