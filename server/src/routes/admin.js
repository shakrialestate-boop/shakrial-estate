import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { HttpError, asyncHandler } from '../middleware/errors.js';
import { crudRouter } from '../lib/crud.js';
import { deleteRemovedFiles } from '../lib/storage.js';
import { MAX_FAQS, schemas } from '../validation.js';
import Property from '../models/Property.js';
import Project from '../models/Project.js';
import Settings, { getSettings } from '../models/Settings.js';
import { Announcement, CompletedProject, Faq, Partner, Service, Society, TeamMember } from '../models/content.js';
import uploads from './uploads.js';
import { redeployOnWrite } from '../lib/redeploy.js';

const slugify = (value) =>
  value.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

const router = Router();
router.use(requireAdmin);

router.use('/uploads', uploads);
// Content changes below this line rebuild the static site's snapshot (uploads alone do not)
router.use(redeployOnWrite);

router.use('/properties', crudRouter(Property, { schema: schemas.property, sort: { updatedAt: -1 } }));
router.use(
  '/projects',
  crudRouter(Project, {
    schema: schemas.project,
    prepare: async (data, existing) => ({ ...data, slug: data.slug || existing?.slug || slugify(data.name) || `project-${Date.now()}` }),
  }),
);
router.use('/completed-projects', crudRouter(CompletedProject, { schema: schemas.completedProject }));
router.use('/team', crudRouter(TeamMember, { schema: schemas.team }));
router.use('/societies', crudRouter(Society, { schema: schemas.society }));
router.use('/services', crudRouter(Service, { schema: schemas.service }));
router.use(
  '/faqs',
  crudRouter(Faq, {
    schema: schemas.faq,
    beforeCreate: async () => {
      if ((await Faq.countDocuments()) >= MAX_FAQS) throw new HttpError(400, `You can have at most ${MAX_FAQS} FAQs. Delete one first.`);
    },
  }),
);
router.use('/partners', crudRouter(Partner, { schema: schemas.partner }));
router.use('/announcements', crudRouter(Announcement, { schema: schemas.announcement }));

router.get('/settings', asyncHandler(async (_req, res) => res.json(await getSettings())));
router.put(
  '/settings',
  asyncHandler(async (req, res) => {
    const data = schemas.settings.parse(req.body);
    const doc = await getSettings();
    const before = doc.toObject();
    doc.set(data);
    await doc.save();
    await deleteRemovedFiles(before, doc.toObject());
    res.json(doc);
  }),
);

router.get(
  '/summary',
  asyncHandler(async (_req, res) => {
    const [properties, published, samples, projects, draftProjects, team, faqs, settings] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ published: true }),
      Property.countDocuments({ isSample: true }),
      Project.countDocuments(),
      Project.countDocuments({ published: false }),
      TeamMember.countDocuments(),
      Faq.countDocuments(),
      Settings.findById('site'),
    ]);
    res.json({
      properties, published, samples, projects, draftProjects, team, faqs,
      maxFaqs: MAX_FAQS,
      hasWhatsapp: Boolean(settings?.whatsappNumber),
      hasPhone: Boolean(settings?.phones?.length),
    });
  }),
);

export default router;
