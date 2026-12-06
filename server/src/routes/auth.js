import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import Admin from '../models/Admin.js';
import { HttpError, asyncHandler } from '../middleware/errors.js';
import { clearSession, requireAdmin, setSession } from '../middleware/auth.js';
import { schemas } from '../validation.js';

const router = Router();

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.isTest ? 1000 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

// Compared against when the email is unknown, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

router.post(
  '/login',
  loginLimit,
  asyncHandler(async (req, res) => {
    const { email, password } = schemas.login.parse(req.body);
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !ok) throw new HttpError(401, 'Email or password is incorrect.');
    setSession(res, admin);
    res.json({ email: admin.email });
  }),
);

router.post('/logout', (_req, res) => {
  clearSession(res);
  res.status(204).end();
});

router.get('/me', requireAdmin, (req, res) => res.json({ email: req.admin.email }));

router.post(
  '/password',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { current, next } = schemas.password.parse(req.body);
    if (!(await bcrypt.compare(current, req.admin.passwordHash))) {
      throw new HttpError(400, 'Current password is incorrect.', [{ path: 'current', message: 'Incorrect password' }]);
    }
    req.admin.passwordHash = await bcrypt.hash(next, 12);
    req.admin.tokenVersion += 1; // logs out other devices
    await req.admin.save();
    setSession(res, req.admin);
    res.status(204).end();
  }),
);

export default router;
