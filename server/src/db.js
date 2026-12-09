import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const here = path.dirname(fileURLToPath(import.meta.url));

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});

export const query = (text, params) => pool.query(text, params);

/** Run the idempotent schema, retrying while PostgreSQL finishes booting. */
export async function initDb() {
  const schema = fs.readFileSync(path.join(here, 'schema.sql'), 'utf8');
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      await pool.query(schema);
      return;
    } catch (err) {
      if (attempt === 30) throw err;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

/** Insert a row from a plain object of whitelisted column names. */
export async function insert(table, data) {
  const keys = Object.keys(data);
  const cols = keys.map((k) => `"${k}"`).join(', ');
  const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
  const { rows } = await query(
    `INSERT INTO ${table} (${cols}) VALUES (${placeholders}) RETURNING *`,
    keys.map((k) => data[k]),
  );
  return rows[0];
}

export async function logActivity(userId, action, entity = '', entityId = null, detail = '') {
  try {
    await query(
      'INSERT INTO activity_log (user_id, action, entity, entity_id, detail) VALUES ($1,$2,$3,$4,$5)',
      [userId, action, entity, entityId, detail],
    );
  } catch {
    /* logging must never break a request */
  }
}

export async function notify(userId, title, body = '', link = '') {
  await query(
    'INSERT INTO notifications (user_id, title, body, link) VALUES ($1,$2,$3,$4)',
    [userId, title, body, link],
  );
}

export async function getSettings(keys) {
  const { rows } = await query('SELECT key, value FROM settings');
  const all = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  if (!keys) return all;
  return Object.fromEntries(keys.map((k) => [k, all[k] ?? '']));
}
