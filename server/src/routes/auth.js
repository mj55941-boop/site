import { Router } from 'express';
import { query, insert, notify } from '../db.js';
import {
  ah, fail, str, isEmail,
} from '../util.js';
import {
  hashPassword, verifyPassword, publicUser, setSessionCookie, clearSessionCookie, requireAuth,
} from '../auth.js';

const router = Router();

router.post('/register', ah(async (req, res) => {
  const name = str(req.body.name, 80);
  const email = str(req.body.email, 160).toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2) fail(400, 'نام را کامل وارد کنید.');
  if (!isEmail(email)) fail(400, 'نشانی رایانامه معتبر نیست.');
  if (password.length < 8) fail(400, 'گذرواژه باید حداقل ۸ نویسه باشد.');

  const { rows: existing } = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing[0]) fail(409, 'این نشانی رایانامه قبلاً ثبت شده است.');

  const user = await insert('users', {
    email, name, password_hash: await hashPassword(password), role: 'member',
  });
  await insert('profiles', { user_id: user.id });
  await notify(user.id, 'به کانون نوین خوش آمدید', 'حساب شما ساخته شد. می‌توانید در رویدادها ثبت‌نام کنید و ایده بفرستید.', '/dashboard');

  setSessionCookie(res, user.id);
  res.status(201).json({ user: publicUser(user) });
}));

router.post('/login', ah(async (req, res) => {
  const email = str(req.body.email, 160).toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) fail(400, 'نشانی رایانامه و گذرواژه را وارد کنید.');

  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    fail(401, 'نشانی رایانامه یا گذرواژه درست نیست.');
  }
  setSessionCookie(res, user.id);
  res.json({ user: publicUser(user) });
}));

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  if (!req.user) return res.json({ user: null, profile: null });
  res.json({ user: req.user });
});

router.get('/me/full', requireAuth, ah(async (req, res) => {
  const { rows } = await query('SELECT * FROM profiles WHERE user_id = $1', [req.user.id]);
  res.json({ user: req.user, profile: rows[0] || null });
}));

export default router;
