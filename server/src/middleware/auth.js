import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import Admin from '../models/Admin.js';
import { HttpError, asyncHandler } from './errors.js';

export const COOKIE = 'shakrial_admin';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function setSession(res, admin) {
  const token = jwt.sign({ sub: String(admin._id), v: admin.tokenVersion }, config.jwtSecret, { expiresIn: '7d' });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.isProduction,
    maxAge: MAX_AGE,
    path: '/api',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'strict', secure: config.isProduction, path: '/api' });
}

export const requireAdmin = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE];
  if (!token) throw new HttpError(401, 'Please log in.');
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, 'Your session has ended. Please log in again.');
  }
  const admin = await Admin.findById(payload.sub);
  if (!admin || admin.tokenVersion !== payload.v) throw new HttpError(401, 'Your session has ended. Please log in again.');
  req.admin = admin;
  next();
});

/**
 * Blocks cross-site form posts: a state-changing request must come from this site
 * or from an origin listed in CLIENT_ORIGIN. (The cookie is also SameSite=Strict.)
 */
export function sameOrigin(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return next();
  let host = '';
  try {
    host = new URL(origin).host;
  } catch {
    /* malformed Origin: blocked below */
  }
  // Compare hosts, not protocols: behind an HTTPS proxy the app itself sees plain http
  if (host === req.get('host') || config.clientOrigins.includes(origin)) return next();
  return next(new HttpError(403, 'Request blocked.'));
}
