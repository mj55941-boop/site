import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'node:fs';
import path from 'node:path';
import { initDb } from './db.js';
import { seed } from './seed.js';
import { attachUser } from './auth.js';
import { HttpError } from './util.js';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import meRoutes from './routes/me.js';
import submissionRoutes from './routes/submissions.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// The client is served same-origin through the dev proxy; this allowlist only
// matters for direct API access from a known preview origin.
const ALLOWED_ORIGINS = [process.env.PUBLIC_ORIGIN, 'http://localhost:3000', 'http://127.0.0.1:3000']
  .filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(attachUser);

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

app.use('/api/auth', authRoutes);
app.use('/api', contentRoutes);
app.use('/api', meRoutes);
app.use('/api', submissionRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => res.status(404).json({ error: 'نشانی درخواستی پیدا نشد.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err?.code === '23505') {
    return res.status(409).json({ error: 'این مقدار قبلاً ثبت شده است.' });
  }
  if (err?.code === '23503') {
    return res.status(400).json({ error: 'ارجاع انتخاب‌شده معتبر نیست.' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'داده ارسالی معتبر نیست.' });
  }
  console.error('[api]', err);
  res.status(500).json({ error: 'خطای غیرمنتظره در سرور رخ داد. لطفاً بعداً دوباره تلاش کنید.' });
});

async function start() {
  await initDb();
  await seed();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[api] Novin API listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[api] failed to start', err);
  process.exit(1);
});
