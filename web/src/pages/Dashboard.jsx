import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays, Bookmark, Bell, Lightbulb, PenLine, Handshake, UserCog, LayoutDashboard,
  Trash2, CheckCheck, ExternalLink, ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import {
  formatDate, formatDateTime, REGISTRATION_STATUS, REVIEW_STATUS, roleLabel, faDigits,
} from '../lib/format';
import { Seo } from '../components/Seo';
import { AuthGate } from '../components/AuthGate';
import {
  Alert, Badge, Button, EmptyState, Field, Input, Spinner, Tabs, Textarea,
} from '../components/ui';

function StatusBadge({ map, status }) {
  const meta = map[status];
  return <Badge tone={meta?.tone || 'muted'}>{meta?.label || status}</Badge>;
}

function Overview({ onTab }) {
  const { data, loading, error } = useFetch(() => api.get('/api/me/overview'), [], null);
  if (loading) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;

  const cards = [
    { key: 'registrations', label: 'ثبت‌نام‌ها', icon: CalendarDays, tab: 'registrations' },
    { key: 'applications', label: 'درخواست‌های دوره', icon: Handshake, tab: 'courses' },
    { key: 'ideas', label: 'ایده‌ها', icon: Lightbulb, tab: 'ideas' },
    { key: 'works', label: 'آثار', icon: PenLine, tab: 'works' },
    { key: 'saved', label: 'ذخیره‌شده‌ها', icon: Bookmark, tab: 'saved' },
    { key: 'unread', label: 'اعلان‌های نخوانده', icon: Bell, tab: 'notifications' },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map(({ key, label, icon: Icon, tab }) => (
        <button
          key={key}
          type="button"
          onClick={() => onTab(tab)}
          className="rounded-xl2 border border-sand-200 bg-white p-5 text-right transition-shadow hover:shadow-soft"
        >
          <Icon className="size-5 text-gold-500" aria-hidden="true" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">{faDigits(data?.[key] || 0)}</p>
          <p className="mt-1 text-caption text-ink/60">{label}</p>
        </button>
      ))}
    </div>
  );
}

function Registrations() {
  const { data, loading, error, setData } = useFetch(() => api.get('/api/me/registrations'), [], []);
  const [busy, setBusy] = useState(null);

  const cancel = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('ثبت‌نام لغو شود؟ جای شما آزاد می‌شود.')) return;
    setBusy(id);
    try {
      await api.del(`/api/registrations/${id}`);
      setData((items) => items.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)));
    } catch (err) {
      // eslint-disable-next-line no-alert
      window.alert(err.message);
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!data.length) {
    return <EmptyState title="هنوز در رویدادی ثبت‌نام نکرده‌اید" description="رویدادهای پیش‌رو را ببینید و جای خود را رزرو کنید." action={<Button to="/events">مشاهده رویدادها</Button>} />;
  }

  return (
    <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl2 border border-sand-200 bg-white">
      {data.map((item) => (
        <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Link to={`/events/${item.slug}`} className="font-semibold text-navy-900 hover:text-lapis">{item.title}</Link>
            <p className="mt-1 text-caption text-ink/55">
              {formatDate(item.starts_at)} · {item.location || 'مکان اعلام می‌شود'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <StatusBadge map={REGISTRATION_STATUS} status={item.status} />
            {item.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => cancel(item.id)}
                disabled={busy === item.id}
                className="inline-flex items-center gap-1 text-caption font-semibold text-danger hover:underline disabled:opacity-50"
              >
                <Trash2 className="size-3.5" aria-hidden="true" /> لغو
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function CourseRequests() {
  const { data, loading, error } = useFetch(() => api.get('/api/me/applications'), [], []);
  if (loading) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!data.length) {
    return <EmptyState title="درخواستی ثبت نشده است" description="از صفحه دوره‌ها می‌توانید درخواست ثبت‌نام بفرستید." action={<Button to="/courses">مشاهده دوره‌ها</Button>} />;
  }
  return (
    <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl2 border border-sand-200 bg-white">
      {data.map((item) => (
        <li key={item.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-navy-900">
              {item.course_title || item.role_type}
            </p>
            <p className="mt-1 text-caption text-ink/55">
              {item.role_type} · {formatDate(item.created_at)}
            </p>
            {item.admin_notes && (
              <p className="mt-1 rounded bg-sand-100 px-2 py-1 text-caption text-ink/70">یادداشت مدیر: {item.admin_notes}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge map={REVIEW_STATUS} status={item.status} />
            {item.course_slug && (
              <Link to={`/courses/${item.course_slug}`} className="text-caption text-lapis hover:underline">صفحه دوره</Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Submissions({ endpoint, emptyTitle, emptyText, cta, ctaLabel, kind }) {
  const { data, loading, error } = useFetch(() => api.get(endpoint), [endpoint], []);
  if (loading) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyText} action={<Button to={cta}>{ctaLabel}</Button>} />;
  }
  return (
    <ul className="space-y-3">
      {data.map((item) => (
        <li key={item.id} className="rounded-xl2 border border-sand-200 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-navy-900">{item.title || item.role_type}</p>
              <p className="mt-1 text-caption text-ink/55">
                {item.category || (kind === 'work' ? item.author : '')} · {formatDate(item.created_at)}
              </p>
            </div>
            <StatusBadge map={REVIEW_STATUS} status={item.status} />
          </div>
          {item.description && <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink/70">{item.description}</p>}
          {item.message && <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink/70">{item.message}</p>}
          {item.admin_notes && (
            <p className="mt-2 rounded bg-sand-100 px-2 py-1 text-caption text-ink/70">یادداشت مدیر: {item.admin_notes}</p>
          )}
          {item.file_url && (
            <a
              href={item.file_url}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-2 inline-flex items-center gap-1 text-caption text-lapis hover:underline"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" /> مشاهده فایل پیوست
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function Saved() {
  const { data, loading, error, setData } = useFetch(() => api.get('/api/me/saved'), [], []);

  const remove = async (id) => {
    try {
      await api.del(`/api/saved/${id}`);
      setData((items) => items.filter((item) => item.id !== id));
    } catch {
      /* ignore */
    }
  };

  if (loading) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!data.length) {
    return <EmptyState title="فهرست ذخیره‌شده‌ها خالی است" description="مقاله‌ها، دوره‌ها و فرصت‌ها را ذخیره کنید تا بعداً راحت پیدا شوند." action={<Button to="/magazine">مرور مجله</Button>} />;
  }
  return (
    <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl2 border border-sand-200 bg-white">
      {data.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-3 p-4">
          <div>
            <Link to={item.href} className="font-semibold text-navy-900 hover:text-lapis">{item.title}</Link>
            <p className="mt-1 text-caption text-ink/55">{item.item_type} · {formatDate(item.created_at)}</p>
          </div>
          <button
            type="button"
            onClick={() => remove(item.id)}
            className="text-caption text-danger hover:underline"
            aria-label={`حذف ${item.title} از ذخیره‌ها`}
          >
            حذف
          </button>
        </li>
      ))}
    </ul>
  );
}

function Notifications() {
  const { data, loading, error, setData } = useFetch(() => api.get('/api/me/notifications'), [], []);

  const markAll = async () => {
    await api.post('/api/notifications/read-all');
    setData((items) => items.map((item) => ({ ...item, read: true })));
  };

  const markOne = async (id) => {
    await api.post(`/api/notifications/${id}/read`);
    setData((items) => items.map((item) => (item.id === id ? { ...item, read: true } : item)));
  };

  if (loading) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!data.length) return <EmptyState title="اعلانی ندارید" description="اعلان‌های ثبت‌نام و بررسی درخواست‌ها اینجا نمایش داده می‌شود." />;

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button variant="outline" size="sm" onClick={markAll}>
          <CheckCheck className="size-4" aria-hidden="true" /> خواندن همه
        </Button>
      </div>
      <ul className="space-y-2">
        {data.map((item) => (
          <li
            key={item.id}
            className={`rounded-xl border p-4 ${item.read ? 'border-sand-200 bg-white' : 'border-gold-400/40 bg-gold-400/5'}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-navy-900">{item.title}</p>
                <p className="mt-1 text-sm leading-7 text-ink/70">{item.body}</p>
                <p className="mt-1.5 text-caption text-ink/45">{formatDateTime(item.created_at)}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                {!item.read && (
                  <button type="button" onClick={() => markOne(item.id)} className="text-caption font-semibold text-gold-600 hover:underline">
                    خوانده شد
                  </button>
                )}
                {item.link && <Link to={item.link} className="text-caption text-lapis hover:underline">مشاهده</Link>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Profile() {
  const { refresh } = useAuth();
  const { data, loading, error } = useFetch(() => api.get('/api/auth/me/full'), [], null);
  const [form, setForm] = useState(null);
  const [state, setState] = useState({ loading: false, error: '', success: '' });

  useEffect(() => {
    if (data) {
      setForm({
        name: data.user?.name || '',
        bio: data.profile?.bio || '',
        phone: data.profile?.phone || '',
        city: data.profile?.city || '',
        birth_year: data.profile?.birth_year || '',
      });
    }
  }, [data]);

  if (loading || !form) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;

  const submit = async (event) => {
    event.preventDefault();
    setState({ loading: true, error: '', success: '' });
    try {
      await api.patch('/api/me', {
        ...form,
        birth_year: form.birth_year === '' ? null : Number(form.birth_year),
      });
      await refresh();
      setState({ loading: false, error: '', success: 'اطلاعات شما ذخیره شد.' });
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl2 border border-sand-200 bg-white p-6">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="نام و نام خانوادگی" htmlFor="profile-name" required>
          <Input id="profile-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="رایانامه" htmlFor="profile-email" hint="نشانی رایانامه قابل تغییر نیست.">
          <Input id="profile-email" value={data.user?.email || ''} disabled dir="ltr" className="text-left" />
        </Field>
        <Field label="شهر" htmlFor="profile-city">
          <Input id="profile-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </Field>
        <Field label="شماره تماس" htmlFor="profile-phone">
          <Input id="profile-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} dir="ltr" className="text-left" />
        </Field>
        <Field label="سال تولد" htmlFor="profile-year" hint="برای برنامه‌های مناسب سن.">
          <Input
            id="profile-year"
            type="number"
            min="1300"
            max="1420"
            value={form.birth_year}
            onChange={(e) => setForm({ ...form, birth_year: e.target.value })}
          />
        </Field>
        <Field label="نقش حساب" htmlFor="profile-role">
          <Input id="profile-role" value={roleLabel(data.user?.role)} disabled />
        </Field>
      </div>

      <Field label="درباره من" htmlFor="profile-bio" hint="این متن برای کاربران دیگر نمایش داده نمی‌شود.">
        <Textarea id="profile-bio" rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
      </Field>

      <Button type="submit" loading={state.loading}>ذخیره تغییرات</Button>
    </form>
  );
}

const TABS = [
  { value: 'overview', label: 'نمای کلی', icon: LayoutDashboard },
  { value: 'registrations', label: 'ثبت‌نام‌ها', icon: CalendarDays },
  { value: 'courses', label: 'دوره‌ها', icon: Handshake },
  { value: 'ideas', label: 'ایده‌ها', icon: Lightbulb },
  { value: 'works', label: 'آثار', icon: PenLine },
  { value: 'saved', label: 'ذخیره‌ها', icon: Bookmark },
  { value: 'notifications', label: 'اعلان‌ها', icon: Bell },
  { value: 'profile', label: 'پروفایل', icon: UserCog },
];

function DashboardInner() {
  const { user, isStaff } = useAuth();
  const [tab, setTab] = useState('overview');

  return (
    <section className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">داشبورد اعضا</p>
          <h1 className="mt-2 text-heading font-extrabold text-navy-900">سلام {user?.name}</h1>
          <p className="mt-1 text-sm text-ink/60">اینجا ثبت‌نام‌ها، درخواست‌ها و اعلان‌های شماست.</p>
        </div>
        <div className="flex gap-2">
          {isStaff && <Button to="/admin" variant="outline" size="sm"><ShieldCheck className="size-4" aria-hidden="true" /> مدیریت سایت</Button>}
          <Button to="/events" variant="outline" size="sm">رویدادها</Button>
        </div>
      </div>

      <Tabs items={TABS} value={tab} onChange={setTab} className="mt-8" />

      <div className="mt-6">
        {tab === 'overview' && <Overview onTab={setTab} />}
        {tab === 'registrations' && <Registrations />}
        {tab === 'courses' && <CourseRequests />}
        {tab === 'ideas' && (
          <Submissions
            endpoint="/api/me/ideas"
            emptyTitle="هنوز ایده‌ای نفرستاده‌اید"
            emptyText="ایده‌ی رویداد یا کارگاه خود را ثبت کنید تا بررسی شود."
            cta="/submit-idea"
            ctaLabel="ارسال ایده"
          />
        )}
        {tab === 'works' && (
          <Submissions
            endpoint="/api/me/works"
            kind="work"
            emptyTitle="هنوز اثری نفرستاده‌اید"
            emptyText="شعر، داستان، یادداشت یا اثر هنری خود را بفرستید."
            cta="/submit-work"
            ctaLabel="ارسال اثر"
          />
        )}
        {tab === 'saved' && <Saved />}
        {tab === 'notifications' && <Notifications />}
        {tab === 'profile' && <Profile />}
      </div>
    </section>
  );
}

export default function Dashboard() {
  return (
    <>
      <Seo title="داشبورد من" description="ثبت‌نام‌ها، درخواست‌ها، ایده‌ها، آثار و اعلان‌های شما در کانون نوین." noIndex />
      <AuthGate title="برای دیدن داشبورد وارد شوید" description="داشبورد، ثبت‌نام‌ها و درخواست‌های شما را نشان می‌دهد.">
        <DashboardInner />
      </AuthGate>
    </>
  );
}
