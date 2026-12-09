import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { query, insert } from '../db.js';
import { ah, fail, str, isEmail, bool } from '../util.js';
import { requireAuth } from '../auth.js';

const router = Router();
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase().slice(0, 8) || '.bin';
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new Error('INVALID_TYPE'));
    }
    cb(null, true);
  },
});

router.post('/ideas', requireAuth, ah(async (req, res) => {
  const title = str(req.body.title, 160);
  const description = str(req.body.description, 4000);
  if (title.length < 4) fail(400, 'عنوان ایده باید حداقل ۴ نویسه باشد.');
  if (description.length < 20) fail(400, 'توضیح ایده را کامل‌تر بنویسید (حداقل ۲۰ نویسه).');
  const row = await insert('ideas', {
    user_id: req.user.id,
    title,
    category: str(req.body.category, 80),
    description,
    audience: str(req.body.audience, 300),
    objectives: str(req.body.objectives, 1000),
    contact: str(req.body.contact, 160),
  });
  res.status(201).json(row);
}));

router.post('/works', requireAuth, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return next(Object.assign(new Error('حجم فایل نباید بیش از ۵ مگابایت باشد.'), { status: 400 }));
      if (err.message === 'INVALID_TYPE') return next(Object.assign(new Error('فقط تصویر (JPG، PNG، WEBP، GIF) یا PDF مجاز است.'), { status: 400 }));
      return next(err);
    }
    next();
  });
}, ah(async (req, res) => {
  if (!req.user) fail(401, 'برای این کار باید وارد حساب خود شوید.');
  const title = str(req.body.title, 160);
  const description = str(req.body.description, 4000);
  if (title.length < 3) fail(400, 'عنوان اثر را وارد کنید.');
  if (description.length < 20) fail(400, 'توضیح اثر را کامل‌تر بنویسید.');
  const row = await insert('works', {
    user_id: req.user.id,
    title,
    description,
    category: str(req.body.category, 80),
    author: str(req.body.author, 120) || req.user.name,
    file_url: req.file ? `/uploads/${req.file.filename}` : '',
  });
  if (req.file) {
    await insert('media_assets', { title, url: row.file_url, kind: req.file.mimetype });
  }
  res.status(201).json(row);
}));

router.post('/applications', requireAuth, ah(async (req, res) => {
  const roleType = str(req.body.role_type, 80);
  if (!roleType) fail(400, 'نوع همکاری را انتخاب کنید.');
  const row = await insert('applications', {
    user_id: req.user.id,
    role_type: roleType,
    message: str(req.body.message, 2000),
    availability: str(req.body.availability, 300),
  });
  res.status(201).json(row);
}));

router.post('/newsletter', ah(async (req, res) => {
  const email = str(req.body.email, 160).toLowerCase();
  if (!isEmail(email)) fail(400, 'نشانی رایانامه معتبر نیست.');
  await query(
    'INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email],
  );
  res.json({ ok: true, message: 'عضویت شما در خبرنامه ثبت شد.' });
}));

router.post('/contact', ah(async (req, res) => {
  const name = str(req.body.name, 120);
  const email = str(req.body.email, 160).toLowerCase();
  const message = str(req.body.message, 4000);
  if (name.length < 2) fail(400, 'نام را وارد کنید.');
  if (!isEmail(email)) fail(400, 'نشانی رایانامه معتبر نیست.');
  if (message.length < 10) fail(400, 'متن پیام را کامل‌تر بنویسید.');
  await insert('contact_messages', { name, email, message });
  res.json({ ok: true, message: 'پیام شما ثبت شد. پاسخ‌گویی از طریق همین نشانی انجام می‌شود.' });
}));

export default router;
