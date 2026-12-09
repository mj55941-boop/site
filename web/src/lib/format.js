const numberFormatter = new Intl.NumberFormat('fa-IR');
const dateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric', month: 'long', day: 'numeric',
});
const shortDateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric', month: '2-digit', day: '2-digit',
});
const dateTimeFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  dateStyle: 'medium', timeStyle: 'short',
});
const timeFormatter = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' });

/** Convert Latin digits to Persian digits for user-facing numbers. */
export const faDigits = (value) => String(value ?? '').replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

export const num = (value) => numberFormatter.format(Number(value) || 0);

export const money = (value) => {
  const amount = Number(value) || 0;
  if (amount <= 0) return 'رایگان';
  return `${numberFormatter.format(amount)} تومان`;
};

/** Date-only values arrive as YYYY-MM-DD; anchor them at noon to avoid day shifts. */
const toDate = (value) => {
  if (!value) return null;
  const text = String(value);
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T12:00:00` : text);
};

export const formatDate = (value) => (value ? dateFormatter.format(toDate(value)) : '—');
export const formatShortDate = (value) => (value ? shortDateFormatter.format(toDate(value)) : '—');
export const formatDateTime = (value) => (value ? dateTimeFormatter.format(toDate(value)) : '—');
export const formatTime = (value) => (value ? timeFormatter.format(toDate(value)) : '—');

export const daysUntil = (value) => {
  if (!value) return null;
  const target = new Date(value);
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - start) / 86400000);
};

export const isExpired = (value) => {
  const days = daysUntil(value);
  return days !== null && days < 0;
};

export const deadlineLabel = (value) => {
  const days = daysUntil(value);
  if (days === null) return 'بدون مهلت مشخص';
  if (days < 0) return 'مهلت پایان یافته';
  if (days === 0) return 'آخرین روز';
  return `${faDigits(days)} روز مانده`;
};

export const REGISTRATION_STATUS = {
  registered: { label: 'ثبت‌نام‌شده', tone: 'info' },
  pending: { label: 'در انتظار بررسی', tone: 'warning' },
  approved: { label: 'تأییدشده', tone: 'success' },
  waitlisted: { label: 'فهرست انتظار', tone: 'warning' },
  cancelled: { label: 'لغوشده', tone: 'muted' },
};

export const REVIEW_STATUS = {
  pending: { label: 'در انتظار بررسی', tone: 'warning' },
  approved: { label: 'تأییدشده', tone: 'success' },
  rejected: { label: 'ردشده', tone: 'danger' },
};

export const roleLabel = (role) => ({ admin: 'مدیر', editor: 'سردبیر', member: 'عضو' }[role] || role);

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('');
