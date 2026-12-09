import { Link } from 'react-router-dom';
import {
  BookOpen, CalendarDays, Ticket, Lightbulb, PenLine, Handshake, Mail, Users, AtSign, Briefcase, Newspaper,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../lib/hooks';
import { faDigits, formatDateTime } from '../../lib/format';
import { Alert, Spinner } from '../../components/ui';

const CARDS = [
  { key: 'users', label: 'کاربران', icon: Users, to: '/admin/users' },
  { key: 'courses', label: 'دوره‌ها', icon: BookOpen, to: '/admin/courses' },
  { key: 'events', label: 'رویدادها', icon: CalendarDays, to: '/admin/events' },
  { key: 'registrations', label: 'ثبت‌نام‌ها', icon: Ticket, to: '/admin/registrations', alertKey: 'pending_registrations', alertLabel: 'در انتظار بررسی' },
  { key: 'jobs', label: 'فرصت‌های فعال', icon: Briefcase, to: '/admin/jobs' },
  { key: 'articles', label: 'مقاله‌ها', icon: Newspaper, to: '/admin/articles' },
  { key: 'pending_ideas', label: 'ایده‌های در انتظار', icon: Lightbulb, to: '/admin/ideas' },
  { key: 'pending_works', label: 'آثار در انتظار', icon: PenLine, to: '/admin/works' },
  { key: 'pending_applications', label: 'درخواست‌های همکاری', icon: Handshake, to: '/admin/applications' },
  { key: 'open_messages', label: 'پیام‌های بی‌پاسخ', icon: Mail, to: '/admin/contact_messages' },
  { key: 'subscribers', label: 'اعضای خبرنامه', icon: AtSign, to: '/admin/newsletter_subscribers' },
];

export default function AdminOverview() {
  const { data, loading, error } = useFetch(() => api.get('/api/admin/overview'), [], null);
  const { data: activity } = useFetch(() => api.get('/api/admin/activity'), [], []);

  if (loading) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;

  return (
    <div>
      <h1 className="text-xl font-extrabold text-navy-900">نمای کلی</h1>
      <p className="mt-1 text-caption text-ink/55">وضعیت کلی محتوا و درخواست‌های در انتظار بررسی.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {CARDS.map(({ key, label, icon: Icon, to, alertKey, alertLabel }) => {
          const value = data?.[key] || 0;
          const alertValue = alertKey ? data?.[alertKey] || 0 : 0;
          return (
            <Link
              key={key}
              to={to}
              className="rounded-xl2 border border-sand-200 bg-white p-4 transition-shadow hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <Icon className="size-5 text-gold-500" aria-hidden="true" />
                {alertValue > 0 && (
                  <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-bold text-warning">
                    {faDigits(alertValue)} {alertLabel}
                  </span>
                )}
              </div>
              <p className="mt-3 text-2xl font-extrabold text-navy-900">{faDigits(value)}</p>
              <p className="mt-0.5 text-caption text-ink/60">{label}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 rounded-xl2 border border-sand-200 bg-white">
        <div className="border-b border-sand-200 px-4 py-3">
          <h2 className="text-sm font-bold text-navy-900">آخرین فعالیت‌های مدیریتی</h2>
        </div>
        {!activity?.length ? (
          <p className="px-4 py-8 text-center text-sm text-ink/55">فعالیتی ثبت نشده است.</p>
        ) : (
          <ul className="divide-y divide-sand-200">
            {activity.slice(0, 8).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                <span className="text-ink/75">
                  <span className="font-semibold text-navy-900">{item.user_name || 'سامانه'}</span>
                  {' — '}
                  {item.action}
                  {item.entity ? ` · ${item.entity}` : ''}
                  {item.detail ? ` (${item.detail})` : ''}
                </span>
                <span className="text-caption text-ink/45">{formatDateTime(item.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="border-t border-sand-200 px-4 py-2.5">
          <Link to="/admin/activity" className="text-caption font-semibold text-lapis hover:underline">گزارش کامل فعالیت</Link>
        </div>
      </div>
    </div>
  );
}
