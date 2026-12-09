import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Building2, MapPin, CalendarDays, Wifi, BadgeCheck, ExternalLink, ShieldAlert,
} from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import {
  formatDate, deadlineLabel, isExpired, daysUntil,
} from '../lib/format';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { Alert, Badge, Button, Spinner } from '../components/ui';
import { SaveButton } from '../components/cards';

export default function JobDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: job, loading, error } = useFetch(() => api.get(`/api/jobs/${slug}`), [slug], null);
  const [saved, setSaved] = useState(false);

  if (loading) return <div className="container-page"><Spinner /></div>;
  if (error) {
    return (
      <div className="container-page py-16">
        <Alert tone="danger" title="فرصت پیدا نشد">{error}</Alert>
        <Button to="/opportunities" variant="outline" className="mt-5">بازگشت به فهرست فرصت‌ها</Button>
      </div>
    );
  }

  const expired = isExpired(job.deadline);
  const days = daysUntil(job.deadline);

  const toggleSave = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/opportunities/${slug}` } });
      return;
    }
    const data = await api.post('/api/saved/toggle', { item_type: 'job', item_id: job.id });
    setSaved(data.saved);
  };

  return (
    <>
      <Seo title={job.title} description={job.summary} type="article" />
      <PageHero
        eyebrow={`${job.type}${job.is_remote ? ' · دورکاری' : ''}`}
        title={job.title}
        description={job.summary}
        breadcrumb={[{ label: 'فرصت‌ها', to: '/opportunities' }, { label: job.title }]}
        compact
      >
        <div className="flex flex-wrap items-center gap-2">
          {job.is_demo && <Badge tone="gold">محتوای نمونه</Badge>}
          <Badge tone="onDark">{job.type}</Badge>
          {job.verified && <Badge tone="success"><BadgeCheck className="size-3" aria-hidden="true" /> راستی‌آزمایی‌شده</Badge>}
          {expired && <Badge tone="danger">مهلت پایان یافته</Badge>}
        </div>
      </PageHero>

      <section className="container-page py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <article className="lg:col-span-8">
            {job.is_demo && (
              <Alert tone="warning" className="mb-6">
                <span className="inline-flex items-center gap-2">
                  <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
                  این آگهی نمونه است و برای نمایش ساختار اطلاعات منتشر شده؛ سازمان، مکان و لینک درخواست واقعی نیستند.
                </span>
              </Alert>
            )}

            <h2 className="text-heading font-extrabold text-navy-900">شرح فرصت</h2>
            <div className="prose-fa mt-4">
              {(job.description || job.summary).split('\n').filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Building2, label: 'سازمان', value: job.organization },
                { icon: MapPin, label: 'مکان', value: job.is_remote ? 'دورکاری' : job.location || 'نامشخص' },
                { icon: CalendarDays, label: 'تاریخ انتشار', value: formatDate(job.published_at) },
                { icon: CalendarDays, label: 'مهلت درخواست', value: job.deadline ? formatDate(job.deadline) : 'بدون مهلت مشخص' },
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
                <div className="flex items-center justify-between">
                  <span className="text-caption text-ink/55">وضعیت</span>
                  <Badge tone={expired ? 'danger' : days !== null && days <= 7 ? 'warning' : 'success'}>
                    {deadlineLabel(job.deadline)}
                  </Badge>
                </div>
                <p className="mt-3 text-caption leading-6 text-ink/55">
                  {job.is_remote ? <Wifi className="ml-1 inline size-3.5" aria-hidden="true" /> : null}
                  {job.is_remote ? 'این فرصت به‌صورت دورکاری است.' : 'این فرصت حضوری است.'}
                </p>

                {job.apply_url && !job.is_demo ? (
                  <Button
                    href={job.apply_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-4 w-full"
                    size="lg"
                  >
                    درخواست در منبع اصلی
                    <ExternalLink className="size-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button className="mt-4 w-full" size="lg" disabled>
                    {expired ? 'مهلت درخواست پایان یافته' : 'لینک درخواست ثبت نشده است'}
                  </Button>
                )}

                <div className="mt-3">
                  <SaveButton active={saved} onClick={toggleSave} label="ذخیره این فرصت" />
                </div>
                <p className="mt-4 text-caption leading-6 text-ink/50">
                  پیش از ارسال اطلاعات شخصی، صحت آگهی و سازمان منتشرکننده را بررسی کنید.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
