import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CalendarDays, Clock, Users, GraduationCap, MapPin, BookOpen, Loader2,
} from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { money, faDigits, formatDate, REVIEW_STATUS } from '../lib/format';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import {
  Alert, Badge, Button, Field, Modal, Spinner, Textarea,
} from '../components/ui';
import { CategoryArt } from '../components/art/Art';

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: course, loading, error } = useFetch(() => api.get(`/api/courses/${slug}`), [slug], null);
  const { data: myApplications, setData: setApplications } = useFetch(
    () => (user ? api.get('/api/me/applications') : Promise.resolve([])),
    [user?.id],
    [],
  );

  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [state, setState] = useState({ loading: false, error: '', success: '' });
  const [saved, setSaved] = useState(false);

  const existing = (myApplications || []).find((item) => item.course_id === course?.id);

  useEffect(() => { setState((prev) => ({ ...prev, success: '' })); }, [slug]);

  if (loading) return <div className="container-page"><Spinner /></div>;
  if (error) {
    return (
      <div className="container-page py-16">
        <Alert tone="danger" title="دوره پیدا نشد">{error}</Alert>
        <Button to="/courses" variant="outline" className="mt-5">بازگشت به فهرست دوره‌ها</Button>
      </div>
    );
  }

  const startRegistration = () => {
    if (!user) {
      navigate('/login', { state: { from: `/courses/${slug}` } });
      return;
    }
    setOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setState({ loading: true, error: '', success: '' });
    try {
      const data = await api.post(`/api/courses/${course.id}/register`, { notes });
      setState({ loading: false, error: '', success: data.message });
      setOpen(false);
      setApplications(await api.get('/api/me/applications'));
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  const toggleSave = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/courses/${slug}` } });
      return;
    }
    const data = await api.post('/api/saved/toggle', { item_type: 'course', item_id: course.id });
    setSaved(data.saved);
  };

  return (
    <>
      <Seo title={course.title} description={course.summary} type="article" />
      <PageHero
        eyebrow={`${course.mode} · ${course.level}`}
        title={course.title}
        description={course.summary}
        breadcrumb={[{ label: 'دوره‌ها', to: '/courses' }, { label: course.title }]}
        compact
      >
        <div className="flex flex-wrap items-center gap-2">
          {course.is_demo && <Badge tone="gold">محتوای نمونه</Badge>}
          <Badge tone="onDark">{course.level}</Badge>
          <Badge tone="onDark">{course.mode}</Badge>
        </div>
      </PageHero>

      <section className="container-page py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="overflow-hidden rounded-xl2 border border-sand-200">
              <CategoryArt motif="arch" className="flex h-40 items-center justify-center" />
            </div>

            <h2 className="mt-8 text-heading font-extrabold text-navy-900">درباره این دوره</h2>
            <div className="prose-fa mt-4">
              {(course.description || course.summary).split('\n').filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: GraduationCap, label: 'مدرس', value: course.instructor },
                { icon: BookOpen, label: 'سطح', value: course.level },
                { icon: MapPin, label: 'شیوه برگزاری', value: course.mode },
                { icon: CalendarDays, label: 'تاریخ شروع', value: formatDate(course.start_date) },
                { icon: Clock, label: 'مدت', value: course.duration || '—' },
                { icon: Users, label: 'ظرفیت', value: `${faDigits(course.capacity)} نفر` },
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
          </article>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-xl2 border border-sand-200 bg-white p-6">
                <p className="text-caption text-ink/55">شهریه</p>
                <p className="mt-1 text-2xl font-extrabold text-navy-900">{money(course.price)}</p>
                <div className="mt-4 space-y-2 text-sm text-ink/70">
                  <p className="flex items-center justify-between">
                    <span>شروع</span>
                    <span className="font-semibold text-navy-900">{formatDate(course.start_date)}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span>ظرفیت</span>
                    <span className="font-semibold text-navy-900">{faDigits(course.capacity)} نفر</span>
                  </p>
                </div>

                {existing ? (
                  <Alert tone="info" className="mt-5">
                    وضعیت درخواست شما: {REVIEW_STATUS[existing.status]?.label || existing.status}
                  </Alert>
                ) : (
                  <Button className="mt-5 w-full" size="lg" onClick={startRegistration}>
                    {user ? 'درخواست ثبت‌نام' : 'ورود و ثبت‌نام'}
                  </Button>
                )}
                {state.success && <Alert tone="success" className="mt-3">{state.success}</Alert>}
                {state.error && <Alert tone="danger" className="mt-3">{state.error}</Alert>}

                <button
                  type="button"
                  onClick={toggleSave}
                  aria-pressed={saved}
                  className="mt-3 w-full rounded-lg border border-navy-900/15 py-2 text-sm font-semibold text-ink/70 hover:bg-navy-900/5"
                >
                  {saved ? 'ذخیره شده در فهرست من' : 'ذخیره این دوره'}
                </button>
                <p className="mt-3 text-caption leading-6 text-ink/50">
                  ثبت‌نام نهایی پس از بررسی مدیران تأیید می‌شود.
                </p>
              </div>
              <div className="rounded-xl2 border border-sand-200 bg-sand-100/60 p-5">
                <p className="text-sm font-bold text-navy-900">سؤالی دارید؟</p>
                <p className="mt-1 text-caption leading-6 text-ink/65">
                  برای پرسش درباره محتوا یا زمان‌بندی، از صفحه تماس پیام بفرستید.
                </p>
                <Button to="/contact" variant="outline" size="sm" className="mt-3">تماس با کانون</Button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="درخواست ثبت‌نام در دوره"
        footer={(
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>انصراف</Button>
            <Button onClick={submit} loading={state.loading}>
              {state.loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              ثبت درخواست
            </Button>
          </div>
        )}
      >
        <p className="text-sm leading-7 text-ink/70">
          درخواست شما برای «{course.title}» ثبت و توسط مدیران بررسی می‌شود.
        </p>
        <Field label="توضیح برای مدیران (اختیاری)" htmlFor="course-notes" className="mt-4">
          <Textarea
            id="course-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="مثلاً: پیش‌نیاز یا سؤال خاصی دارم."
          />
        </Field>
      </Modal>
    </>
  );
}
