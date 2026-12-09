import { Link } from 'react-router-dom';
import {
  ArrowLeft, CalendarDays, MapPin, Clock, Users, Wifi, BadgeCheck, Bookmark,
} from 'lucide-react';
import { Badge, cx } from '../ui';
import { CategoryArt } from '../art/Art';
import {
  formatDate, formatTime, money, faDigits, num, deadlineLabel, daysUntil,
} from '../../lib/format';
import { categoryHref } from '../../lib/categories';

export function DemoBadge({ show, className }) {
  if (!show) return null;
  return <Badge tone="gold" className={className}>محتوای نمونه</Badge>;
}

/* ------------------------------------------------------------- CourseCard */
export function CourseCard({ course }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl2 border border-sand-200 bg-white transition-shadow hover:shadow-lift">
      <div className="relative">
        <CategoryArt motif="arch" className="flex h-28 items-center justify-center" />
        <Badge tone="dark" className="absolute right-3 top-3">{course.mode}</Badge>
        {course.is_demo && <DemoBadge show className="absolute left-3 top-3 bg-sand-50/95" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-ink/55">
          <span className="rounded bg-sand-100 px-1.5 py-0.5 font-medium text-navy-900/70">{course.level}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {formatDate(course.start_date)}
          </span>
        </div>
        <h3 className="mt-2.5 text-lg font-bold leading-7 text-navy-900">
          <Link to={`/courses/${course.slug}`} className="hover:text-lapis">{course.title}</Link>
        </h3>
        <p className="mt-1 text-caption text-ink/55">{course.instructor}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-7 text-ink/70">{course.summary}</p>
        <div className="mt-auto flex items-center justify-between border-t border-sand-200 pt-3.5 text-sm">
          <span className="font-bold text-navy-900">{money(course.price)}</span>
          <span className="inline-flex items-center gap-1 text-caption text-ink/55">
            <Users className="size-3.5" aria-hidden="true" />
            ظرفیت {faDigits(course.capacity)}
          </span>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------- EventCard */
export function EventCard({ event }) {
  const registered = Number(event.registered_count) || 0;
  const capacity = Number(event.capacity) || 0;
  const percent = capacity > 0 ? Math.min(100, Math.round((registered / capacity) * 100)) : 0;
  const full = capacity > 0 && registered >= capacity;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl2 border border-sand-200 bg-white transition-shadow hover:shadow-lift">
      <div className="relative">
        <CategoryArt motif="mountains" className="flex h-28 items-center justify-center" />
        <Badge tone="dark" className="absolute right-3 top-3">{event.type}</Badge>
        {event.is_demo && <DemoBadge show className="absolute left-3 top-3 bg-sand-50/95" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink/55">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {formatDate(event.starts_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatTime(event.starts_at)}
          </span>
        </div>
        <h3 className="mt-2.5 text-lg font-bold leading-7 text-navy-900">
          <Link to={`/events/${event.slug}`} className="hover:text-lapis">{event.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink/70">{event.summary}</p>
        {event.location && (
          <p className="mt-2.5 inline-flex items-center gap-1 text-caption text-ink/55">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" /> {event.location}
          </p>
        )}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between text-caption text-ink/60">
            <span>{full ? 'ظرفیت تکمیل' : `${faDigits(capacity - registered)} جای خالی`}</span>
            <span>{money(event.price)}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-sand-200" role="presentation">
            <div
              className={cx('h-full rounded-full', full ? 'bg-danger' : 'bg-gold-400')}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- JobCard */
export function JobCard({ job }) {
  const days = daysUntil(job.deadline);
  const expired = days !== null && days < 0;
  return (
    <article className={cx(
      'rounded-xl2 border bg-white p-5 transition-shadow hover:shadow-soft',
      expired ? 'border-sand-200 opacity-70' : 'border-sand-200',
    )}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="info">{job.type}</Badge>
        {job.is_remote && <Badge tone="muted"><Wifi className="size-3" aria-hidden="true" /> دورکاری</Badge>}
        {job.verified && <Badge tone="success"><BadgeCheck className="size-3" aria-hidden="true" /> راستی‌آزمایی‌شده</Badge>}
        {job.is_demo && <DemoBadge show />}
        {expired && <Badge tone="danger">مهلت پایان یافته</Badge>}
      </div>
      <h3 className="mt-3 text-lg font-bold leading-7 text-navy-900">
        <Link to={`/opportunities/${job.slug}`} className="hover:text-lapis">{job.title}</Link>
      </h3>
      <p className="mt-1 text-sm text-ink/60">{job.organization}</p>
      <p className="mt-2.5 line-clamp-2 text-sm leading-7 text-ink/70">{job.summary}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 pt-3 text-caption text-ink/60">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden="true" /> {job.location || 'نامشخص'}
        </span>
        <span className={cx(!expired && days !== null && days <= 7 && 'font-semibold text-warning')}>
          {deadlineLabel(job.deadline)}
        </span>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------ ArticleCard */
export function ArticleCard({ article, featured }) {
  return (
    <article className={cx(
      'group flex h-full flex-col overflow-hidden rounded-xl2 border border-sand-200 bg-white transition-shadow hover:shadow-lift',
      featured && 'sm:flex-row',
    )}>
      <div className={cx('relative', featured ? 'sm:w-2/5' : '')}>
        <CategoryArt
          motif={article.category_slug === 'media-literacy' ? 'signal' : 'book'}
          className={cx('flex items-center justify-center', featured ? 'h-40 sm:h-full' : 'h-32')}
        />
        {article.is_demo && <DemoBadge show className="absolute left-3 top-3 bg-sand-50/95" />}
      </div>
      <div className={cx('flex flex-1 flex-col p-5', featured && 'sm:p-6')}>
        {article.category_title && <p className="eyebrow">{article.category_title}</p>}
        <h3 className={cx('mt-1.5 font-bold leading-8 text-navy-900', featured ? 'text-xl' : 'text-lg')}>
          <Link to={`/magazine/${article.slug}`} className="hover:text-lapis">{article.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink/70">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-4 text-caption text-ink/55">
          <span>{article.author}</span>
          <span>{formatDate(article.published_at)}</span>
        </div>
      </div>
    </article>
  );
}

/* ----------------------------------------------------------- CategoryCard */
export function CategoryCard({ category, index }) {
  return (
    <Link
      to={categoryHref(category.slug)}
      className="group relative flex flex-col overflow-hidden rounded-xl2 border border-sand-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <CategoryArt motif={category.motif} className="flex h-24 items-center justify-center" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold leading-7 text-navy-900 group-hover:text-lapis">{category.title}</h3>
          <span className="mt-1 text-caption font-bold text-ink/25">{faDigits(String(index + 1).padStart(2, '0'))}</span>
        </div>
        <p className="mt-2 line-clamp-3 text-caption leading-6 text-ink/65">{category.description}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-caption font-semibold text-gold-600">
          ورود به بخش
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

/* ---------------------------------------------------------------- SaveBtn */
export function SaveButton({ active, onClick, label = 'ذخیره' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={Boolean(active)}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-caption font-semibold transition-colors',
        active
          ? 'border-gold-400 bg-gold-400/15 text-gold-600'
          : 'border-navy-900/15 text-ink/65 hover:bg-navy-900/5',
      )}
    >
      <Bookmark className={cx('size-3.5', active && 'fill-current')} aria-hidden="true" />
      {active ? 'ذخیره شده' : label}
    </button>
  );
}

/* ------------------------------------------------------------ StatStrip */
export function StatStrip({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl2 border border-sand-200 bg-sand-200 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-white px-4 py-5 text-center">
          <dt className="text-caption text-ink/55">{item.label}</dt>
          <dd className="mt-1 text-2xl font-extrabold text-navy-900">{num(item.value)}</dd>
        </div>
      ))}
    </dl>
  );
}
