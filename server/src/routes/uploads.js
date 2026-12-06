import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { encode } from 'blurhash';
import { HttpError, asyncHandler } from '../middleware/errors.js';
import { deleteFile, saveFile } from '../lib/storage.js';

const MB = 1024 * 1024;
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/heic', 'image/heif'];

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * MB, files: 1 } });

/** 4x3 component blurhash from a 32px thumbnail; empty if it fails (the photo still works). */
async function blurhashOf(buffer) {
  try {
    const { data, info } = await sharp(buffer).raw().ensureAlpha().resize(32, 32, { fit: 'inside' }).toBuffer({ resolveWithObject: true });
    return encode(new Uint8ClampedArray(data), info.width, info.height, 4, 3);
  } catch {
    return '';
  }
}

const router = Router();

/** POST /api/admin/uploads?kind=image|document, form field "file". */
router.post(
  '/',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const file = req.file;
    if (!file) throw new HttpError(400, 'Choose a file to upload.');
    const kind = req.query.kind === 'document' ? 'document' : 'image';

    if (kind === 'document') {
      const isPdf = file.buffer.subarray(0, 5).toString('latin1') === '%PDF-';
      if (!isPdf) throw new HttpError(400, 'Brochures must be PDF files.');
      return res.status(201).json(await saveFile(file.buffer, { kind, extension: 'pdf' }));
    }

    if (!imageTypes.includes(file.mimetype) || file.size > 10 * MB) {
      throw new HttpError(400, 'Use a JPG, PNG or WebP image up to 10 MB.');
    }
    let output;
    try {
      // Fix rotation from phone cameras, cap the size, convert to WebP
      output = await sharp(file.buffer, { failOn: 'error' })
        .rotate()
        .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
    } catch {
      throw new HttpError(400, 'This image could not be read. Try a JPG or PNG.');
    }
    const saved = await saveFile(output, { kind, extension: 'webp' });
    return res.status(201).json({ ...saved, blurhash: await blurhashOf(output) });
  }),
);

/** DELETE /api/admin/uploads  { publicId }: for a file uploaded but never saved. */
router.delete(
  '/',
  asyncHandler(async (req, res) => {
    const publicId = String(req.body?.publicId ?? '');
    if (publicId) await deleteFile(publicId);
    res.status(204).end();
  }),
);

export default router;
