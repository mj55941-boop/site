import { Router } from 'express';
import { query, getSettings } from '../db.js';
import {
  ah, fail, paging, int,
} from '../util.js';

const router = Router();

const PUBLIC_SETTINGS = [
  'site_name', 'site_name_latin', 'tagline', 'contact_email', 'contact_phone', 'contact_address',
  'social_instagram', 'social_telegram', 'social_linkedin', 'social_youtube', 'footer_note',
  'intro_enabled', 'demo_notice',
];

const ARTICLE_SELECT = `
  SELECT a.*, c.slug AS category_slug, c.title AS category_title
  FROM articles a LEFT JOIN categories c ON c.id = a.category_id`;

router.get('/categories', ah(async (_req, res) => {
  const { rows } = await query('SELECT * FROM categories ORDER BY sort ASC, id ASC');
  res.json(rows);
}));

router.get('/courses', ah(async (req, res) => {
  const { page, limit, offset } = paging(req);
  const where = ["status = 'published'"];
  const params = [];
  if (req.query.level) {
    params.push(req.query.level);
    where.push(`level = $${params.length}`);
  }
  if (req.query.mode) {
    params.push(req.query.mode);
    where.push(`mode = $${params.length}`);
  }
  if (req.query.q) {
    params.push(`%${req.query.q}%`);
    where.push(`(title ILIKE $${params.length} OR summary ILIKE $${params.length} OR instructor ILIKE $${params.length})`);
  }
  const clause = `WHERE ${where.join(' AND ')}`;
  const { rows: countRows } = await query(`SELECT count(*)::int AS n FROM courses ${clause}`, params);
  const { rows } = await query(
    `SELECT * FROM courses ${clause} ORDER BY start_date ASC NULLS LAST, id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  res.json({ items: rows, total: countRows[0].n, page, limit });
}));

router.get('/courses/:slug', ah(async (req, res) => {
  const { rows } = await query("SELECT * FROM courses WHERE slug = $1 AND status = 'published'", [req.params.slug]);
  if (!rows[0]) fail(404, 'دوره مورد نظر پیدا نشد.');
  res.json(rows[0]);
}));

router.get('/events', ah(async (req, res) => {
  const { page, limit, offset } = paging(req, 12, 100);
  const where = ["status = 'published'"];
  const params = [];
  if (req.query.type) {
    params.push(req.query.type);
    where.push(`type = $${params.length}`);
  }
  if (req.query.past === '1') {
    where.push('starts_at < now()');
  } else if (req.query.all !== '1') {
    where.push("starts_at >= now() - interval '1 day'");
  }
  if (req.query.q) {
    params.push(`%${req.query.q}%`);
    where.push(`(title ILIKE $${params.length} OR summary ILIKE $${params.length})`);
  }
  const clause = `WHERE ${where.join(' AND ')}`;
  const { rows: countRows } = await query(`SELECT count(*)::int AS n FROM events ${clause}`, params);
  const { rows } = await query(
    `SELECT e.*, (
        SELECT count(*)::int FROM registrations r
        WHERE r.event_id = e.id AND r.status IN ('registered','approved')
      ) AS registered_count
     FROM events e ${clause}
     ORDER BY starts_at ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  res.json({ items: rows, total: countRows[0].n, page, limit });
}));

router.get('/events/:slug', ah(async (req, res) => {
  const { rows } = await query(
    `SELECT e.*, (
       SELECT count(*)::int FROM registrations r
       WHERE r.event_id = e.id AND r.status IN ('registered','approved')
     ) AS registered_count
     FROM events e WHERE e.slug = $1 AND e.status = 'published'`,
    [req.params.slug],
  );
  if (!rows[0]) fail(404, 'رویداد مورد نظر پیدا نشد.');
  res.json(rows[0]);
}));

router.get('/jobs', ah(async (req, res) => {
  const { page, limit, offset } = paging(req);
  const where = ["status = 'published'"];
  const params = [];
  if (req.query.includeExpired !== '1') {
    where.push('(deadline IS NULL OR deadline >= CURRENT_DATE)');
  }
  if (req.query.type) {
    params.push(req.query.type);
    where.push(`type = $${params.length}`);
  }
  if (req.query.remote === '1') where.push('is_remote = true');
  if (req.query.q) {
    params.push(`%${req.query.q}%`);
    where.push(`(title ILIKE $${params.length} OR organization ILIKE $${params.length} OR summary ILIKE $${params.length})`);
  }
  const clause = `WHERE ${where.join(' AND ')}`;
  const { rows: countRows } = await query(`SELECT count(*)::int AS n FROM jobs ${clause}`, params);
  const { rows } = await query(
    `SELECT * FROM jobs ${clause} ORDER BY published_at DESC, id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  res.json({ items: rows, total: countRows[0].n, page, limit });
}));

router.get('/jobs/:slug', ah(async (req, res) => {
  const { rows } = await query("SELECT * FROM jobs WHERE slug = $1 AND status = 'published'", [req.params.slug]);
  if (!rows[0]) fail(404, 'فرصت مورد نظر پیدا نشد.');
  res.json(rows[0]);
}));

router.get('/articles', ah(async (req, res) => {
  const { page, limit, offset } = paging(req);
  const where = ["a.status = 'published'"];
  const params = [];
  if (req.query.category) {
    params.push(req.query.category);
    where.push(`c.slug = $${params.length}`);
  }
  if (req.query.q) {
    params.push(`%${req.query.q}%`);
    where.push(`(a.title ILIKE $${params.length} OR a.excerpt ILIKE $${params.length})`);
  }
  const clause = `WHERE ${where.join(' AND ')}`;
  const { rows: countRows } = await query(
    `SELECT count(*)::int AS n FROM articles a LEFT JOIN categories c ON c.id = a.category_id ${clause}`, params,
  );
  const { rows } = await query(
    `${ARTICLE_SELECT} ${clause} ORDER BY a.published_at DESC, a.id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  res.json({ items: rows, total: countRows[0].n, page, limit });
}));

router.get('/articles/:slug', ah(async (req, res) => {
  const { rows } = await query(`${ARTICLE_SELECT} WHERE a.slug = $1 AND a.status = 'published'`, [req.params.slug]);
  if (!rows[0]) fail(404, 'مقاله مورد نظر پیدا نشد.');
  res.json(rows[0]);
}));

router.get('/works', ah(async (req, res) => {
  const params = [];
  let clause = "WHERE w.status = 'approved'";
  if (req.query.category) {
    params.push(req.query.category);
    clause += ` AND w.category = $${params.length}`;
  }
  const { rows } = await query(
    `SELECT w.id, w.title, w.description, w.category, w.author, w.file_url, w.created_at
     FROM works w ${clause} ORDER BY w.created_at DESC LIMIT 12`,
    params,
  );
  res.json(rows);
}));

router.get('/settings', ah(async (_req, res) => {
  res.json(await getSettings(PUBLIC_SETTINGS));
}));

router.get('/pages/:slug', ah(async (req, res) => {
  const { rows } = await query('SELECT * FROM pages WHERE slug = $1', [req.params.slug]);
  if (!rows[0]) fail(404, 'صفحه مورد نظر پیدا نشد.');
  res.json(rows[0]);
}));

router.get('/faqs', ah(async (_req, res) => {
  const { rows } = await query('SELECT * FROM faqs ORDER BY sort ASC, id ASC');
  res.json(rows);
}));

router.get('/search', ah(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json({ query: q, results: [] });
  const like = `%${q}%`;
  const [courses, events, jobs, articles] = await Promise.all([
    query("SELECT slug, title, summary FROM courses WHERE status='published' AND (title ILIKE $1 OR summary ILIKE $1) LIMIT 5", [like]),
    query("SELECT slug, title, summary FROM events WHERE status='published' AND (title ILIKE $1 OR summary ILIKE $1) LIMIT 5", [like]),
    query("SELECT slug, title, summary FROM jobs WHERE status='published' AND (title ILIKE $1 OR organization ILIKE $1 OR summary ILIKE $1) LIMIT 5", [like]),
    query("SELECT slug, title, excerpt AS summary FROM articles WHERE status='published' AND (title ILIKE $1 OR excerpt ILIKE $1) LIMIT 5", [like]),
  ]);
  const results = [
    ...courses.rows.map((r) => ({ ...r, kind: 'دوره', href: `/courses/${r.slug}` })),
    ...events.rows.map((r) => ({ ...r, kind: 'رویداد', href: `/events/${r.slug}` })),
    ...jobs.rows.map((r) => ({ ...r, kind: 'فرصت', href: `/opportunities/${r.slug}` })),
    ...articles.rows.map((r) => ({ ...r, kind: 'مقاله', href: `/magazine/${r.slug}` })),
  ];
  res.json({ query: q, results });
}));

router.get('/home', ah(async (_req, res) => {
  const [categories, events, courses, jobs, articles, settings, counts] = await Promise.all([
    query('SELECT * FROM categories ORDER BY sort ASC'),
    query(
      `SELECT e.*, (SELECT count(*)::int FROM registrations r WHERE r.event_id = e.id AND r.status IN ('registered','approved')) AS registered_count
       FROM events e WHERE e.status='published' AND e.starts_at >= now() - interval '1 day'
       ORDER BY e.starts_at ASC LIMIT 3`,
    ),
    query("SELECT * FROM courses WHERE status='published' ORDER BY start_date ASC NULLS LAST LIMIT 3"),
    query("SELECT * FROM jobs WHERE status='published' AND (deadline IS NULL OR deadline >= CURRENT_DATE) ORDER BY published_at DESC LIMIT 3"),
    query(`${ARTICLE_SELECT} WHERE a.status='published' ORDER BY a.published_at DESC LIMIT 3`),
    getSettings(PUBLIC_SETTINGS),
    query(`SELECT
      (SELECT count(*)::int FROM events WHERE status='published') AS events,
      (SELECT count(*)::int FROM courses WHERE status='published') AS courses,
      (SELECT count(*)::int FROM articles WHERE status='published') AS articles,
      (SELECT count(*)::int FROM users) AS members`),
  ]);
  res.json({
    categories: categories.rows,
    events: events.rows,
    courses: courses.rows,
    jobs: jobs.rows,
    articles: articles.rows,
    settings,
    stats: counts.rows[0],
  });
}));

export default router;
