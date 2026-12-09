import { Router } from 'express';
import { query, insert, notify, logActivity, getSettings } from '../db.js';
import {
  ah, fail, str, int, bool, paging, slugify, toCsv,
} from '../util.js';
import { requireRole } from '../auth.js';
import { RESOURCES } from '../resources.js';

const router = Router();
router.use(requireRole('admin', 'editor'));

const onlyAdmin = requireRole('admin');

const REG_STATUS = {
  registered: 'ثبت‌نام‌شده',
  pending: 'در انتظار بررسی',
  approved: 'تأییدشده',
  waitlisted: 'فهرست انتظار',
  cancelled: 'لغوشده',
};
const REVIEW_STATUS = { pending: 'در انتظار بررسی', approved: 'تأییدشده', rejected: 'ردشده' };

const SETTING_KEYS = [
  'site_name', 'site_name_latin', 'tagline', 'contact_email', 'contact_phone', 'contact_address',
  'social_instagram', 'social_telegram', 'social_linkedin', 'social_youtube', 'footer_note',
  'intro_enabled', 'demo_notice',
];

function resourceOr404(name) {
  const config = RESOURCES[name];
  if (!config) fail(404, 'بخش مدیریتی مورد نظر پیدا نشد.');
  return config;
}

function coerce(field, raw) {
  if (field.type === 'number') {
    if (raw === '' || raw === null || raw === undefined) return undefined;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) ? n : undefined;
  }
  if (field.type === 'checkbox') return bool(raw);
  if (field.type === 'datetime' || field.type === 'date') {
    const value = str(raw, 40);
    return value || null;
  }
  if (field.optionsSource === 'categories') {
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) ? n : null;
  }
  return str(raw, field.type === 'textarea' ? 20000 : 500);
}

router.get('/schema', (req, res) => {
  res.json({
    resources: Object.entries(RESOURCES).map(([key, r]) => ({
      key,
      label: r.label,
      fields: r.fields,
      readonly: Boolean(r.readonly),
      searchable: r.searchable,
    })),
    canManageUsers: req.user.role === 'admin',
    statuses: { registrations: REG_STATUS, review: REVIEW_STATUS },
  });
});

router.get('/overview', ah(async (_req, res) => {
  const { rows } = await query(`SELECT
    (SELECT count(*)::int FROM users) AS users,
    (SELECT count(*)::int FROM courses) AS courses,
    (SELECT count(*)::int FROM events) AS events,
    (SELECT count(*)::int FROM registrations WHERE status <> 'cancelled') AS registrations,
    (SELECT count(*)::int FROM registrations WHERE status = 'pending') AS pending_registrations,
    (SELECT count(*)::int FROM jobs WHERE status='published' AND (deadline IS NULL OR deadline >= CURRENT_DATE)) AS jobs,
    (SELECT count(*)::int FROM articles) AS articles,
    (SELECT count(*)::int FROM ideas WHERE status='pending') AS pending_ideas,
    (SELECT count(*)::int FROM works WHERE status='pending') AS pending_works,
    (SELECT count(*)::int FROM applications WHERE status='pending') AS pending_applications,
    (SELECT count(*)::int FROM contact_messages WHERE handled = false) AS open_messages,
    (SELECT count(*)::int FROM newsletter_subscribers) AS subscribers`);
  res.json(rows[0]);
}));

router.get('/activity', ah(async (_req, res) => {
  const { rows } = await query(
    `SELECT a.*, u.name AS user_name FROM activity_log a
     LEFT JOIN users u ON u.id = a.user_id ORDER BY a.created_at DESC LIMIT 60`,
  );
  res.json(rows);
}));

/* ---------------------------------------------------------------- users */
router.get('/users', ah(async (req, res) => {
  const { page, limit, offset } = paging(req, 20);
  const q = str(req.query.q, 120);
  const params = [];
  let clause = '';
  if (q) {
    params.push(`%${q}%`);
    clause = `WHERE u.name ILIKE $1 OR u.email ILIKE $1`;
  }
  const { rows: countRows } = await query(`SELECT count(*)::int AS n FROM users u ${clause}`, params);
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.role, u.created_at, p.city, p.phone
     FROM users u LEFT JOIN profiles p ON p.user_id = u.id ${clause}
     ORDER BY u.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  res.json({ items: rows, total: countRows[0].n, page, limit });
}));

router.patch('/users/:id/role', onlyAdmin, ah(async (req, res) => {
  const role = str(req.body.role, 20);
  if (!['member', 'editor', 'admin'].includes(role)) fail(400, 'نقش نامعتبر است.');
  const id = int(req.params.id);
  if (id === req.user.id) fail(400, 'نقش حساب خودتان را نمی‌توانید تغییر دهید.');
  const { rows } = await query('UPDATE users SET role=$1 WHERE id=$2 RETURNING id, name, email, role', [role, id]);
  if (!rows[0]) fail(404, 'کاربر پیدا نشد.');
  await logActivity(req.user.id, 'role_change', 'users', id, `نقش به ${role} تغییر کرد`);
  res.json(rows[0]);
}));

/* -------------------------------------------------------- registrations */
router.get('/registrations', ah(async (req, res) => {
  const { page, limit, offset } = paging(req, 20);
  const params = [];
  const where = [];
  if (req.query.status) {
    params.push(req.query.status);
    where.push(`r.status = $${params.length}`);
  }
  if (req.query.q) {
    params.push(`%${req.query.q}%`);
    where.push(`(u.name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR e.title ILIKE $${params.length})`);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const { rows: countRows } = await query(
    `SELECT count(*)::int AS n FROM registrations r JOIN users u ON u.id=r.user_id JOIN events e ON e.id=r.event_id ${clause}`, params,
  );
  const { rows } = await query(
    `SELECT r.*, u.name AS user_name, u.email AS user_email, e.title AS event_title, e.slug AS event_slug
     FROM registrations r JOIN users u ON u.id=r.user_id JOIN events e ON e.id=r.event_id
     ${clause} ORDER BY r.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  res.json({ items: rows, total: countRows[0].n, page, limit });
}));

router.patch('/registrations/:id', ah(async (req, res) => {
  const status = str(req.body.status, 20);
  if (!REG_STATUS[status]) fail(400, 'وضعیت نامعتبر است.');
  const id = int(req.params.id);
  const adminNotes = str(req.body.admin_notes, 1000);
  const { rows } = await query(
    'UPDATE registrations SET status=$1, admin_notes=$2 WHERE id=$3 RETURNING *', [status, adminNotes, id],
  );
  if (!rows[0]) fail(404, 'ثبت‌نام پیدا نشد.');
  const { rows: ev } = await query('SELECT title, slug FROM events WHERE id=$1', [rows[0].event_id]);
  await notify(
    rows[0].user_id,
    'تغییر وضعیت ثبت‌نام',
    `وضعیت ثبت‌نام شما در «${ev[0]?.title || 'رویداد'}» به «${REG_STATUS[status]}» تغییر کرد.`,
    ev[0] ? `/events/${ev[0].slug}` : '/dashboard',
  );
  await logActivity(req.user.id, 'registration_status', 'registrations', id, status);
  res.json(rows[0]);
}));

/* ------------------------------------------------------- review queues */
const REVIEW_QUEUES = {
  ideas: { table: 'ideas', label: 'ایده‌ها', titleCol: 'title', join: '', extra: '' },
  works: { table: 'works', label: 'آثار', titleCol: 'title', join: '', extra: '' },
  applications: {
    table: 'applications',
    label: 'درخواست‌های همکاری',
    titleCol: 'role_type',
    join: 'LEFT JOIN courses c ON c.id = t.course_id',
    extra: ', c.title AS course_title',
  },
};

for (const [key, cfg] of Object.entries(REVIEW_QUEUES)) {
  router.get(`/${key}`, ah(async (req, res) => {
    const { page, limit, offset } = paging(req, 20);
    const params = [];
    const where = [];
    if (req.query.status) {
      params.push(req.query.status);
      where.push(`t.status = $${params.length}`);
    }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const { rows: countRows } = await query(`SELECT count(*)::int AS n FROM ${cfg.table} t ${clause}`, params);
    const { rows } = await query(
      `SELECT t.*, u.name AS user_name, u.email AS user_email ${cfg.extra} FROM ${cfg.table} t
       JOIN users u ON u.id = t.user_id ${cfg.join} ${clause}
       ORDER BY t.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );
    res.json({ items: rows, total: countRows[0].n, page, limit });
  }));

  router.patch(`/${key}/:id`, ah(async (req, res) => {
    const status = str(req.body.status, 20);
    if (!REVIEW_STATUS[status]) fail(400, 'وضعیت نامعتبر است.');
    const id = int(req.params.id);
    const adminNotes = str(req.body.admin_notes, 1000);
    const { rows } = await query(
      `UPDATE ${cfg.table} SET status=$1, admin_notes=$2 WHERE id=$3 RETURNING *`, [status, adminNotes, id],
    );
    if (!rows[0]) fail(404, 'موردی پیدا نشد.');
    await notify(
      rows[0].user_id,
      `بررسی ${cfg.label}`,
      `وضعیت «${rows[0][cfg.titleCol]}» به «${REVIEW_STATUS[status]}» تغییر کرد.`,
      '/dashboard',
    );
    await logActivity(req.user.id, `${key}_status`, key, id, status);
    res.json(rows[0]);
  }));
}

/* ------------------------------------------------------------ settings */
router.get('/settings', ah(async (_req, res) => {
  res.json(await getSettings(SETTING_KEYS));
}));

router.patch('/settings', ah(async (req, res) => {
  for (const key of SETTING_KEYS) {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) {
      const value = str(req.body[key], 2000);
      await query(
        `INSERT INTO settings (key, value) VALUES ($1,$2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [key, value],
      );
    }
  }
  await logActivity(req.user.id, 'settings_update', 'settings', null, 'تنظیمات سایت به‌روزرسانی شد');
  res.json(await getSettings(SETTING_KEYS));
}));

/* -------------------------------------------------------------- export */
router.get('/export/:resource', ah(async (req, res) => {
  const key = req.params.resource;
  const config = resourceOr404(key);
  const columns = [{ key: 'id', label: 'شناسه' }, ...config.fields.map((f) => ({ key: f.name, label: f.label }))];
  const { rows } = await query(`SELECT * FROM ${config.table} ORDER BY ${config.order}`);
  const csv = toCsv(rows, columns);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${key}.csv"`);
  res.send(csv);
}));

/* ------------------------------------------------------- generic CRUD */
router.get('/:resource', ah(async (req, res) => {
  const config = resourceOr404(req.params.resource);
  const { page, limit, offset } = paging(req, 20);
  const params = [];
  let clause = '';
  const q = str(req.query.q, 120);
  if (q && config.searchable?.length) {
    params.push(`%${q}%`);
    const conditions = config.searchable.map((c) => `${c} ILIKE $1`);
    clause = `WHERE ${conditions.join(' OR ')}`;
  }
  const sortField = config.fields.some((f) => f.name === req.query.sort) || req.query.sort === 'id'
    ? req.query.sort : null;
  const direction = req.query.dir === 'asc' ? 'ASC' : 'DESC';
  const order = sortField ? `${sortField} ${direction}` : config.order;

  const { rows: countRows } = await query(`SELECT count(*)::int AS n FROM ${config.table} ${clause}`, params);
  const { rows } = await query(
    `SELECT * FROM ${config.table} ${clause} ORDER BY ${order}
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  res.json({ items: rows, total: countRows[0].n, page, limit });
}));

router.post('/:resource', ah(async (req, res) => {
  const config = resourceOr404(req.params.resource);
  if (config.readonly) fail(403, 'این بخش فقط قابل مشاهده است.');
  const data = {};
  for (const field of config.fields) {
    if (field.name === 'slug') continue;
    const value = coerce(field, req.body[field.name]);
    if (value === undefined) {
      if (field.required) fail(400, `«${field.label}» الزامی است.`);
      continue;
    }
    if (field.required && value === '') {
      fail(400, `«${field.label}» الزامی است.`);
    }
    data[field.name] = value;
  }
  if (config.fields.some((f) => f.name === 'slug')) {
    const requested = str(req.body.slug, 200);
    data.slug = requested ? slugify(requested) : slugify(data.title || 'item');
  }
  let row;
  try {
    row = await insert(config.table, data);
  } catch (err) {
    if (err.code === '23505') {
      data.slug = `${data.slug}-${Date.now().toString(36).slice(-4)}`;
      row = await insert(config.table, data);
    } else if (err.code === '23503') {
      fail(400, 'ارجاع انتخاب‌شده معتبر نیست.');
    } else {
      throw err;
    }
  }
  await logActivity(req.user.id, 'create', req.params.resource, row.id, data.title || data.slug || '');
  res.status(201).json(row);
}));

router.patch('/:resource/:id', ah(async (req, res) => {
  const config = resourceOr404(req.params.resource);
  if (config.readonly) fail(403, 'این بخش فقط قابل مشاهده است.');
  const id = int(req.params.id);
  const sets = [];
  const params = [];
  for (const field of config.fields) {
    if (!Object.prototype.hasOwnProperty.call(req.body, field.name)) continue;
    const value = coerce(field, req.body[field.name]);
    if (value === undefined) {
      if (field.required) fail(400, `«${field.label}» الزامی است.`);
      continue;
    }
    if (field.required && value === '') {
      fail(400, `«${field.label}» الزامی است.`);
    }
    params.push(value);
    sets.push(`${field.name} = $${params.length}`);
  }
  if (!sets.length) fail(400, 'تغییری برای ذخیره وجود ندارد.');
  params.push(id);
  let rows;
  try {
    ({ rows } = await query(
      `UPDATE ${config.table} SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING *`, params,
    ));
  } catch (err) {
    if (err.code === '23503') fail(400, 'ارجاع انتخاب‌شده معتبر نیست.');
    throw err;
  }
  if (!rows[0]) fail(404, 'موردی پیدا نشد.');
  await logActivity(req.user.id, 'update', req.params.resource, id, rows[0].title || rows[0].slug || '');
  res.json(rows[0]);
}));

router.delete('/:resource/:id', ah(async (req, res) => {
  const config = resourceOr404(req.params.resource);
  if (config.readonly) fail(403, 'این بخش فقط قابل مشاهده است.');
  const id = int(req.params.id);
  const { rows } = await query(`DELETE FROM ${config.table} WHERE id = $1 RETURNING id`, [id]);
  if (!rows[0]) fail(404, 'موردی پیدا نشد.');
  await logActivity(req.user.id, 'delete', req.params.resource, id, '');
  res.json({ ok: true });
}));

export default router;
