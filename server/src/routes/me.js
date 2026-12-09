import { Router } from 'express';
import { query, insert, notify } from '../db.js';
import {
  ah, fail, str, int, bool,
} from '../util.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

const ITEM_TABLES = {
  course: { table: 'courses', route: '/courses/' },
  event: { table: 'events', route: '/events/' },
  job: { table: 'jobs', route: '/opportunities/' },
  article: { table: 'articles', route: '/magazine/' },
};

router.patch('/me', ah(async (req, res) => {
  const name = str(req.body.name, 80);
  if (name && name.length < 2) fail(400, 'نام را کامل وارد کنید.');
  if (name) await query('UPDATE users SET name = $1 WHERE id = $2', [name, req.user.id]);

  const profile = {
    bio: str(req.body.bio, 1200),
    phone: str(req.body.phone, 30),
    city: str(req.body.city, 80),
    birth_year: int(req.body.birth_year, null),
    avatar_url: str(req.body.avatar_url, 400),
  };
  const { rows } = await query('SELECT user_id FROM profiles WHERE user_id = $1', [req.user.id]);
  if (rows[0]) {
    await query(
      `UPDATE profiles SET bio=$1, phone=$2, city=$3, birth_year=$4, avatar_url=$5, updated_at=now()
       WHERE user_id=$6`,
      [profile.bio, profile.phone, profile.city, profile.birth_year, profile.avatar_url, req.user.id],
    );
  } else {
    await insert('profiles', { user_id: req.user.id, ...profile });
  }
  const { rows: fresh } = await query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = $1', [req.user.id],
  );
  res.json({ user: fresh[0], profile });
}));

router.get('/me/overview', ah(async (req, res) => {
  const { rows } = await query(
    `SELECT
       (SELECT count(*)::int FROM registrations WHERE user_id=$1 AND status <> 'cancelled') AS registrations,
       (SELECT count(*)::int FROM ideas WHERE user_id=$1) AS ideas,
       (SELECT count(*)::int FROM works WHERE user_id=$1) AS works,
       (SELECT count(*)::int FROM applications WHERE user_id=$1) AS applications,
       (SELECT count(*)::int FROM saved_items WHERE user_id=$1) AS saved,
       (SELECT count(*)::int FROM notifications WHERE user_id=$1 AND read = false) AS unread`,
    [req.user.id],
  );
  res.json(rows[0]);
}));

router.get('/me/registrations', ah(async (req, res) => {
  const { rows } = await query(
    `SELECT r.*, e.title, e.slug, e.starts_at, e.location, e.type
     FROM registrations r JOIN events e ON e.id = r.event_id
     WHERE r.user_id = $1 ORDER BY r.created_at DESC`,
    [req.user.id],
  );
  res.json(rows);
}));

router.post('/events/:id/register', ah(async (req, res) => {
  const eventId = int(req.params.id);
  const { rows: evRows } = await query("SELECT * FROM events WHERE id = $1 AND status = 'published'", [eventId]);
  const event = evRows[0];
  if (!event) fail(404, 'رویداد مورد نظر پیدا نشد.');
  if (new Date(event.starts_at) < new Date()) fail(400, 'مهلت ثبت‌نام در این رویداد گذشته است.');

  const { rows: existing } = await query(
    'SELECT * FROM registrations WHERE user_id = $1 AND event_id = $2', [req.user.id, eventId],
  );
  if (existing[0] && existing[0].status !== 'cancelled') {
    fail(409, 'شما قبلاً برای این رویداد ثبت‌نام کرده‌اید.');
  }

  const { rows: countRows } = await query(
    "SELECT count(*)::int AS n FROM registrations WHERE event_id = $1 AND status IN ('registered','approved')",
    [eventId],
  );
  const full = event.capacity > 0 && countRows[0].n >= event.capacity;
  const status = full ? 'waitlisted' : 'registered';
  const notes = str(req.body.notes, 1000);

  let registration;
  if (existing[0]) {
    const { rows } = await query(
      `UPDATE registrations SET status=$1, notes=$2, created_at=now() WHERE id=$3 RETURNING *`,
      [status, notes, existing[0].id],
    );
    registration = rows[0];
  } else {
    registration = await insert('registrations', {
      user_id: req.user.id, event_id: eventId, status, notes,
    });
  }

  await notify(
    req.user.id,
    full ? 'ثبت‌نام در فهرست انتظار' : 'ثبت‌نام شما انجام شد',
    full
      ? `ظرفیت «${event.title}» تکمیل است؛ در صورت آزاد شدن ظرفیت به شما اطلاع می‌دهیم.`
      : `ثبت‌نام شما برای «${event.title}» ثبت شد.`,
    `/events/${event.slug}`,
  );

  res.status(201).json({
    registration,
    status,
    message: full
      ? 'ظرفیت این رویداد تکمیل است؛ نام شما در فهرست انتظار ثبت شد.'
      : 'ثبت‌نام شما با موفقیت انجام شد.',
  });
}));

router.delete('/registrations/:id', ah(async (req, res) => {
  const id = int(req.params.id);
  const { rows } = await query(
    'SELECT * FROM registrations WHERE id = $1 AND user_id = $2', [id, req.user.id],
  );
  if (!rows[0]) fail(404, 'ثبت‌نام مورد نظر پیدا نشد.');
  await query("UPDATE registrations SET status = 'cancelled' WHERE id = $1", [id]);
  res.json({ ok: true });
}));

router.get('/me/notifications', ah(async (req, res) => {
  const { rows } = await query(
    'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50', [req.user.id],
  );
  res.json(rows);
}));

router.post('/notifications/:id/read', ah(async (req, res) => {
  await query('UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2', [int(req.params.id), req.user.id]);
  res.json({ ok: true });
}));

router.post('/notifications/read-all', ah(async (req, res) => {
  await query('UPDATE notifications SET read = true WHERE user_id = $1', [req.user.id]);
  res.json({ ok: true });
}));

router.get('/me/saved', ah(async (req, res) => {
  const { rows } = await query(
    'SELECT * FROM saved_items WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id],
  );
  const hydrated = [];
  for (const row of rows) {
    const config = ITEM_TABLES[row.item_type];
    if (!config) continue;
    const { rows: itemRows } = await query(
      `SELECT id, slug, title FROM ${config.table} WHERE id = $1`, [row.item_id],
    );
    if (!itemRows[0]) continue;
    hydrated.push({
      ...row,
      title: itemRows[0].title,
      href: `${config.route}${itemRows[0].slug}`,
    });
  }
  res.json(hydrated);
}));

router.post('/saved/toggle', ah(async (req, res) => {
  const itemType = str(req.body.item_type, 20);
  const itemId = int(req.body.item_id);
  if (!ITEM_TABLES[itemType] || !itemId) fail(400, 'نوع آیتم معتبر نیست.');
  const { rows } = await query(
    'SELECT id FROM saved_items WHERE user_id=$1 AND item_type=$2 AND item_id=$3',
    [req.user.id, itemType, itemId],
  );
  if (rows[0]) {
    await query('DELETE FROM saved_items WHERE id = $1', [rows[0].id]);
    return res.json({ saved: false });
  }
  await insert('saved_items', { user_id: req.user.id, item_type: itemType, item_id: itemId });
  res.json({ saved: true });
}));

router.post('/courses/:id/register', ah(async (req, res) => {
  const courseId = int(req.params.id);
  const { rows: courseRows } = await query("SELECT * FROM courses WHERE id = $1 AND status = 'published'", [courseId]);
  const course = courseRows[0];
  if (!course) fail(404, 'دوره مورد نظر پیدا نشد.');

  const { rows: existing } = await query(
    'SELECT id, status FROM applications WHERE user_id = $1 AND course_id = $2', [req.user.id, courseId],
  );
  if (existing[0] && existing[0].status !== 'rejected') {
    fail(409, 'درخواست ثبت‌نام شما برای این دوره قبلاً ثبت شده است.');
  }

  let row;
  if (existing[0]) {
    const { rows } = await query(
      `UPDATE applications SET status='pending', message=$1, created_at=now() WHERE id=$2 RETURNING *`,
      [str(req.body.notes, 1000), existing[0].id],
    );
    row = rows[0];
  } else {
    row = await insert('applications', {
      user_id: req.user.id,
      role_type: 'ثبت‌نام دوره',
      course_id: courseId,
      message: str(req.body.notes, 1000),
    });
  }

  await notify(
    req.user.id,
    'درخواست ثبت‌نام دوره ثبت شد',
    `درخواست شما برای «${course.title}» ثبت شد و در انتظار بررسی است.`,
    `/courses/${course.slug}`,
  );
  res.status(201).json({ application: row, message: 'درخواست ثبت‌نام شما ثبت شد.' });
}));

router.delete('/saved/:id', ah(async (req, res) => {
  const { rowCount } = await query(
    'DELETE FROM saved_items WHERE id = $1 AND user_id = $2', [int(req.params.id), req.user.id],
  );
  if (!rowCount) fail(404, 'مورد ذخیره‌شده پیدا نشد.');
  res.json({ ok: true });
}));

router.get('/me/ideas', ah(async (req, res) => {
  const { rows } = await query('SELECT * FROM ideas WHERE user_id=$1 ORDER BY created_at DESC', [req.user.id]);
  res.json(rows);
}));

router.get('/me/works', ah(async (req, res) => {
  const { rows } = await query('SELECT * FROM works WHERE user_id=$1 ORDER BY created_at DESC', [req.user.id]);
  res.json(rows);
}));

router.get('/me/applications', ah(async (req, res) => {
  const { rows } = await query(
    `SELECT a.*, c.title AS course_title, c.slug AS course_slug
     FROM applications a LEFT JOIN courses c ON c.id = a.course_id
     WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
    [req.user.id],
  );
  res.json(rows);
}));

export default router;
