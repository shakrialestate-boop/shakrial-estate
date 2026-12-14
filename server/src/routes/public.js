import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import Property from '../models/Property.js';
import Project from '../models/Project.js';
import { getSettings } from '../models/Settings.js';
import { Announcement, CompletedProject, Faq, Partner, Service, Society, TeamMember } from '../models/content.js';

const router = Router();
const live = { published: true };
const ordered = { order: 1, createdAt: 1 };

/**
 * Everything the public site needs in one request. The catalogue is small
 * (around ten listings), so the site filters and sorts in the browser.
 */
router.get(
  '/site',
  asyncHandler(async (_req, res) => {
    const [settings, properties, projects, completedProjects, societies, team, services, faqs, partners, announcements] = await Promise.all([
      getSettings(),
      Property.find(live).sort({ updatedAt: -1 }).select('-published -isSample'),
      Project.find(live).sort(ordered).select('-published'),
      CompletedProject.find(live).sort(ordered).select('-published'),
      Society.find(live).sort(ordered).select('-published'),
      TeamMember.find(live).sort(ordered).select('-published'),
      Service.find(live).sort(ordered).select('-published'),
      Faq.find(live).sort(ordered).select('-published'),
      Partner.find(live).sort(ordered).select('-published'),
      Announcement.find(live).sort(ordered).select('-published'),
    ]);
    res.set('Cache-Control', 'no-cache');
    res.json({ settings, properties, projects, completedProjects, societies, team, services, faqs, partners, announcements });
  }),
);

router.get('/health', (_req, res) => res.json({ ok: true }));

export default router;
