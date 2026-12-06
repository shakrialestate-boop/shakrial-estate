import { Router } from 'express';
import { HttpError, asyncHandler } from '../middleware/errors.js';
import { collectAssetIds, deleteFile, deleteRemovedFiles } from './storage.js';

/**
 * Admin CRUD for one model.
 * options.schema: Zod schema; options.sort; options.prepare(data, existing) to adjust input;
 * options.beforeCreate() for limits.
 */
export function crudRouter(Model, { schema, sort = { order: 1, updatedAt: -1 }, prepare, beforeCreate }) {
  const router = Router();

  router.get('/', asyncHandler(async (_req, res) => {
    res.json(await Model.find().sort(sort));
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new HttpError(404, 'Not found');
    res.json(doc);
  }));

  router.post('/', asyncHandler(async (req, res) => {
    let data = schema.parse(req.body);
    if (beforeCreate) await beforeCreate();
    if (prepare) data = await prepare(data, null);
    const doc = await Model.create(data);
    res.status(201).json(doc);
  }));

  router.put('/:id', asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new HttpError(404, 'Not found');
    let data = schema.parse(req.body);
    if (prepare) data = await prepare(data, doc);
    const before = doc.toObject();
    doc.set(data);
    await doc.save();
    await deleteRemovedFiles(before, doc.toObject());
    res.json(doc);
  }));

  /** Partial update (e.g. the Live switch): merged with the saved record, then fully validated. */
  router.patch('/:id', asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new HttpError(404, 'Not found');
    let data = schema.parse({ ...doc.toObject(), ...req.body });
    if (prepare) data = await prepare(data, doc);
    doc.set(data);
    await doc.save();
    res.json(doc);
  }));

  router.delete('/:id', asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) throw new HttpError(404, 'Not found');
    await Promise.all([...collectAssetIds(doc.toObject())].map(deleteFile));
    res.status(204).end();
  }));

  return router;
}
