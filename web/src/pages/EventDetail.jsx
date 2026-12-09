import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CalendarDays, Clock, MapPin, Users, Ticket, Loader2, CalendarPlus,
} from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import {
  formatDate, formatTime, money, faDigits, REGISTRATION_STATUS,
} from '../lib/format';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import {
  Alert, Badge, Button, Field, Modal, Spinner, Textarea,
} from '../components/ui';
import { CategoryArt } from '../components/art/Art';

function downloadIcs(event) {
  const stamp = (value) => new Date(value).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const end = event.ends_at ? new Date(event.ends_at) : new Date(new Date(event.starts_at).getTime() + 2 * 3600000);
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Novin Cultural Center//FA//',
    'BEGIN:VEVENT',
    `UID:novin-event-${event.id}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(event.starts_at)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${event.title}`,
    `LOCATION:${(event.location || '').replace(/,/g, '\\,')}`,
    `DESCRIPTION:${(event.summary || '').replace(/\n/g, ' ')}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `novin-event-${event.slug}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function EventDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: event, loading, error, setData } = useFetch(() => api.get(`/api/events/${slug}`), [slug], null);
  const { data: myRegistrations, setData: setRegistrations } = useFetch(
    () => (user ? api.get('/api/me/registrations') : Promise.resolve([])),
    [user?.id],
    [],
  );

  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [state, setState] = useState({ loading: false, error: '', success: '' });

  const mine = (myRegistrations || []).find((item) => item.event_id === event?.id && item.status !== 'cancelled');
  const registered = Number(event?.registered_count) || 0;
  const capacity = Number(event?.capacity) || 0;
  const full = capacity > 0 && registered >= capacity;
  const percent = capacity > 0 ? Math.min(100, Math.round((registered / capacity) * 100)) : 0;

  if (loading) return <div className="container-page"><Spinner /></div>;
  if (error) {
    return (
      <div className="container-page py-16">
        <Alert tone="danger" title="رویداد پیدا نشد">{error}</Alert>
        <Button to="/events" variant="outline" className="mt-5">بازگشت به رویدادها</Button>
      </div>
    );
  }

  const openRegister = () => {
    if (!user) {
      navigate('/login', { state: { from: `/events/${slug}` } });
      return;
    }
    setState({ loading: false, error: '', success: '' });
    setOpen(true);
  };

  const submit = async (submitEvent) => {
    submitEvent.preventDefault();
    setState({ loading: true, error: '', success: '' });
    try {
      const data = await api.post(`/api/events/${event.id}/register`, { notes });
      setState({ loading: false, error: '', success: data.message });
      setOpen(false);
      setData({ ...event, registered_count: registered + (data.status === 'registered' ? 1 : 0) });
      const fresh = await api.get('/api/me/registrations');
      setRegistrations(fresh);
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  const cancel = async () => {
    if (!mine) return;
    // eslint-disable-next-line no-alert
    if (!window.confirm('ثبت‌نام شما لغو شود؟ این کار قابل بازگشت است اما جای شما آزاد می‌شود.')) return;
    try {
      await api.del(`/api/registrations/${mine.id}`);
      const fresh = await api.get('/api/me/registrations');
      setRegistrations(fresh);
      setData({ ...event, registered_count: Math.max(0, registered - 1) });
      setState({ loading: false, error: '', success: 'ثبت‌نام شما لغو شد.' });
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  return (
    <>
      <Seo title={event.title} description={event.summary} type="article" />
      <PageHero
        eyebrow={event.type}
        title={event.title}
        description={event.summary}
        breadcrumb={[{ label: 'رویدادها', to: '/events' }, { label: event.title }]}
        compact
      >
        <div className="flex flex-wrap items-center gap-2">
          {event.is_demo && <Badge tone="gold">محتوای نمونه</Badge>}
          <Badge tone="onDark">{event.type}</Badge>
          {full && <Badge tone="warning">ظرفیت تکمیل — فهرست انتظار</Badge>}
        </div>
      </PageHero>

      <section className="container-page py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="overflow-hidden rounded-xl2 border border-sand-200">
              <CategoryArt motif="mountains" className="flex h-44 items-center justify-center" />
            </div>

            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: CalendarDays, label: 'تاریخ', value: formatDate(event.starts_at) },
                { icon: Clock, label: 'ساعت', value: `${formatTime(event.starts_at)}${event.ends_at ? ` تا ${formatTime(event.ends_at)}` : ''}` },
                { icon: MapPin, label: 'مکان', value: event.location || 'مکان اعلام می‌شود' },
                { icon: Users, label: 'ظرفیت', value: `${faDigits(capacity)} نفر` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 rounded-xl border border-sand-200 bg-white p-4">
                  <Icon className="mt-0.5 size-5 shrink-0 text-gold-500" aria-hidden="true" />
                  <div>
                    <dt className="text-caption text-ink/55">{label}</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-navy-900">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <h2 className="mt-8 text-heading font-extrabold text-navy-900">درباره این رویداد</h2>
            <div className="prose-fa mt-4">
              {(event.description || event.summary).split('\n').filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <Button variant="outline" size="sm" className="mt-6" onClick={() => downloadIcs(event)}>
              <CalendarPlus className="size-4" aria-hidden="true" />
              افزودن به تقویم (ICS)
            </Button>
          </article>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-xl2 border border-sand-200 bg-white p-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-caption text-ink/55">هزینه</span>
                  <span className="text-xl font-extrabold text-navy-900">{money(event.price)}</span>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-caption text-ink/60">
                    <span>{faDigits(registered)} ثبت‌نام‌شده</span>
                    <span>ظرفیت {faDigits(capacity)}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-sand-200" role="presentation">
                    <div
                      className={`h-full rounded-full ${full ? 'bg-danger' : 'bg-gold-400'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {mine ? (
                  <div className="mt-5 space-y-3">
                    <Alert tone={REGISTRATION_STATUS[mine.status]?.tone || 'info'}>
                      وضعیت ثبت‌نام شما: {REGISTRATION_STATUS[mine.status]?.label || mine.status}
                    </Alert>
                    <Button variant="outline" className="w-full" onClick={cancel}>
                      لغو ثبت‌نام
                    </Button>
                  </div>
                ) : (
                  <Button className="mt-5 w-full" size="lg" onClick={openRegister}>
                    <Ticket className="size-4" aria-hidden="true" />
                    {full ? 'ثبت‌نام در فهرست انتظار' : user ? 'ثبت‌نام در رویداد' : 'ورود و ثبت‌نام'}
                  </Button>
                )}

                {state.success && <Alert tone="success" className="mt-3">{state.success}</Alert>}
                {state.error && <Alert tone="danger" className="mt-3">{state.error}</Alert>}

                <p className="mt-3 text-caption leading-6 text-ink/50">
                  در صورت تکمیل ظرفیت، نام شما در فهرست انتظار ثبت می‌شود و در صورت آزاد شدن جا اطلاع می‌دهیم.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={full ? 'ثبت‌نام در فهرست انتظار' : 'ثبت‌نام در رویداد'}
        footer={(
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>انصراف</Button>
            <Button onClick={submit} loading={state.loading}>
              {state.loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              تأیید ثبت‌نام
            </Button>
          </div>
        )}
      >
        <p className="text-sm leading-7 text-ink/70">
          {full
            ? 'ظرفیت این رویداد تکمیل شده است. با تأیید، نام شما در فهرست انتظار قرار می‌گیرد.'
            : `ثبت‌نام شما برای «${event.title}» در تاریخ ${formatDate(event.starts_at)} انجام می‌شود.`}
        </p>
        <Field label="توضیح (اختیاری)" htmlFor="event-notes" className="mt-4">
          <Textarea
            id="event-notes"
            value={notes}
            onChange={(changeEvent) => setNotes(changeEvent.target.value)}
            placeholder="نیاز یا سؤال خاصی دارید؟"
          />
        </Field>
      </Modal>
    </>
  );
}
