/** Small helpers shared by the API routes. */

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const fail = (status, message) => {
  throw new HttpError(status, message);
};

/** Wrap an async route handler so rejections reach the error middleware. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const str = (value, max = 5000) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

export const int = (value, fallback = null) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
};

export const bool = (value) => value === true || value === 'true' || value === 1 || value === '1';

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || ''));

export const slugify = (value, fallback = 'item') => {
  const base = String(value || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return base || `${fallback}-${Date.now().toString(36)}`;
};

export const paging = (req, defaultLimit = 12, maxLimit = 60) => {
  const page = Math.max(1, int(req.query.page, 1));
  const limit = Math.min(maxLimit, Math.max(1, int(req.query.limit, defaultLimit)));
  return { page, limit, offset: (page - 1) * limit };
};

export const csvCell = (value) => {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (rows, columns) => {
  const header = columns.map((c) => csvCell(c.label)).join(',');
  const body = rows
    .map((row) => columns.map((c) => csvCell(row[c.key])).join(','))
    .join('\n');
  return `\ufeff${header}\n${body}\n`;
};
