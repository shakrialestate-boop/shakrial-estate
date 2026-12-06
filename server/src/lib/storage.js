import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

if (config.useCloudinary) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
}

/**
 * Saves a buffer and returns { url, publicId }.
 * Cloudinary when configured, otherwise server/uploads (development only).
 */
export async function saveFile(buffer, { kind, extension }) {
  if (config.useCloudinary) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `${config.cloudinary.folder}/${kind === 'image' ? 'images' : 'documents'}`,
          resource_type: kind === 'image' ? 'image' : 'raw',
          ...(kind !== 'image' && { format: extension }),
        },
        (error, result) => (error ? reject(error) : resolve({ url: result.secure_url, publicId: `${result.resource_type}:${result.public_id}` })),
      );
      stream.end(buffer);
    });
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomUUID()}.${extension}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
  return { url: `/uploads/${name}`, publicId: `local:${name}` };
}

/** Deletes a stored file. Never throws: a failed delete must not block the edit. */
export async function deleteFile(publicId) {
  if (!publicId) return;
  try {
    if (publicId.startsWith('local:')) {
      const name = path.basename(publicId.slice(6));
      await fs.unlink(path.join(UPLOAD_DIR, name));
    } else if (config.useCloudinary) {
      const [resourceType, ...rest] = publicId.split(':');
      await cloudinary.uploader.destroy(rest.join(':'), { resource_type: resourceType || 'image' });
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') console.warn('Could not delete file', publicId, error?.message);
  }
}

/** All publicIds inside a document (photos, logo, brochure...). */
export function collectAssetIds(value, found = new Set()) {
  if (Array.isArray(value)) value.forEach((item) => collectAssetIds(item, found));
  else if (value && typeof value === 'object') {
    if (typeof value.publicId === 'string' && typeof value.url === 'string' && value.publicId) found.add(value.publicId);
    Object.values(value).forEach((item) => collectAssetIds(item, found));
  }
  return found;
}

/** Deletes files that were in `before` but are no longer in `after`. */
export async function deleteRemovedFiles(before, after) {
  const keep = collectAssetIds(after);
  await Promise.all([...collectAssetIds(before)].filter((id) => !keep.has(id)).map(deleteFile));
}
