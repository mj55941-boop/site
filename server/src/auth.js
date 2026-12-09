import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from './db.js';
import { HttpError } from './util.js';

const COOKIE = 'novin_session';
const SECRET = process.env.JWT_SECRET || 'novin-local-development-signing-key-not-for-production';
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30;

export const hashPassword = (plain) => bcrypt.hash(plain, 10);
export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);

export function publicUser(row) {
  if (!row) return null;
  return { id: row.id, name: row.name, email: row.email, role: row.role, created_at: row.created_at };
}

export function setSessionCookie(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, SECRET, { expiresIn: '30d' });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // the preview proxy terminates TLS; cookies travel same-origin
    maxAge: MAX_AGE_MS,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

async function userFromRequest(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, SECRET);
    const { rows } = await query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [Number(payload.sub)],
    );
    return rows[0] || null;
  } catch {
    return null;
  }
}

/** Attaches req.user when a valid session cookie is present. */
export async function attachUser(req, _res, next) {
  req.user = await userFromRequest(req);
  next();
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'برای این کار باید وارد حساب خود شوید.'));
  next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, 'برای این کار باید وارد حساب خود شوید.'));
    if (!roles.includes(req.user.role)) {
      return next(new HttpError(403, 'دسترسی به این بخش برای شما مجاز نیست.'));
    }
    next();
  };
}

export const isStaff = (user) => Boolean(user && ['admin', 'editor'].includes(user.role));
