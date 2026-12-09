import { useMemo, useState } from 'react';
import { CalendarDays, LayoutGrid, Search } from 'lucide-react';
import { api } from '../lib/api';
import { useList } from '../lib/useList';
import { EVENT_TYPES } from '../lib/categories';
import { faDigits, formatDate, formatTime } from '../lib/format';
import { Seo } from './Seo';
import { PageHero } from './PageHero';
import {
  Alert, Badge, Button, EmptyState, Input, Select, Spinner, Pagination, Tabs,
} from './ui';
import { EventCard } from './cards';

const monthFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long' });
const dayFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric' });
const weekdayFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long' });

/** Listing + month-grouped calendar view for events (and workshop/trip variants). */
export function EventListPage({
  type, eyebrow, title, description, breadcrumbLabel, defaultView = 'list', showFilters = true,
}) {
  const list = useList('/api/events', { limit: 12, ...(type ? { type } : {}) });
  const [view, setView] = useState(defaultView);
  const [term, setTerm] = useState('');

  const grouped = useMemo(() => {
    const map = new Map();
    list.items.forEach((event) => {
      const key = monthFormatter.format(new Date(event.starts_at));
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(event);
    });
    return [...map.entries()];
  }, [list.items]);

  const submitSearch = (event) => {
    event.preventDefault();
    list.update({ q: term.trim() });
  };

  return (
    <>
      <Seo title={title} description={description} />
      <PageHero eyebrow={eyebrow} title={title} description={description} breadcrumb={[{ label: breadcrumbLabel || title }]} />

      <section className="container-page py-12">
        {showFilters && (
          <div className="rounded-xl2 border border-sand-200 bg-white p-4 sm:p-5">
            <form onSubmit={submitSearch} className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-6">
                <label htmlFor="event-q" className="sr-only">جست‌وجو در رویدادها</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
                  <Input
                    id="event-q"
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    placeholder="نام رویداد…"
                    className="pr-9"
                  />
                </div>
              </div>
              {!type && (
                <div className="md:col-span-4">
                  <label htmlFor="event-type" className="sr-only">نوع رویداد</label>
                  <Select
                    id="event-type"
                    value={list.params.type || ''}
                    onChange={(event) => list.update({ type: event.target.value })}
                  >
                    <option value="">همه انواع</option>
                    {EVENT_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}
                  </Select>
                </div>
              )}
              <div className={type ? 'md:col-span-6' : 'md:col-span-2'}>
                <Button type="submit" className="w-full">جست‌وجو</Button>
              </div>
            </form>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-4">
          <Tabs
            items={[
              { value: 'list', label: 'فهرست' },
              { value: 'calendar', label: 'نمای ماهانه' },
            ]}
            value={view}
            onChange={setView}
            className="flex-1 border-b-0"
          />
          <span className="hidden items-center gap-1 text-caption text-ink/50 sm:inline-flex">
            {view === 'list' ? <LayoutGrid className="size-4" aria-hidden="true" /> : <CalendarDays className="size-4" aria-hidden="true" />}
            {faDigits(list.total)} رویداد
          </span>
        </div>

        <div className="mt-6">
          {list.loading && <Spinner />}
          {list.error && <Alert tone="danger">{list.error}</Alert>}
          {!list.loading && !list.items.length && (
            <EmptyState
              title="رویدادی پیدا نشد"
              description="فیلترها را تغییر دهید یا کمی بعد دوباره سر بزنید."
              action={<Button variant="outline" onClick={() => { setTerm(''); list.update({ q: '', type: type || '' }); }}>حذف فیلترها</Button>}
            />
          )}

          {view === 'list' && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {list.items.map((event) => <EventCard key={event.id} event={event} />)}
            </div>
          )}

          {view === 'calendar' && (
            <div className="space-y-8">
              {grouped.map(([month, events]) => (
                <section key={month} aria-label={month}>
                  <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-navy-900">
                    <CalendarDays className="size-4 text-gold-500" aria-hidden="true" />
                    {month}
                  </h3>
                  <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl2 border border-sand-200 bg-white">
                    {events.map((event) => (
                      <li key={event.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex w-20 shrink-0 flex-col items-center rounded-lg bg-sand-100 py-2">
                          <span className="text-xl font-extrabold text-navy-900">
                            {faDigits(dayFormatter.format(new Date(event.starts_at)))}
                          </span>
                          <span className="text-[11px] text-ink/55">{weekdayFormatter.format(new Date(event.starts_at))}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="info">{event.type}</Badge>
                            <span className="text-caption text-ink/55">{formatTime(event.starts_at)}</span>
                          </div>
                          <a href={`/events/${event.slug}`} className="mt-1 block font-semibold text-navy-900 hover:text-lapis">
                            {event.title}
                          </a>
                          <p className="mt-0.5 text-caption text-ink/55">
                            {formatDate(event.starts_at)} · {event.location || 'مکان اعلام می‌شود'}
                          </p>
                        </div>
                        <Button to={`/events/${event.slug}`} size="sm" variant="outline" className="shrink-0">
                          جزئیات
                        </Button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          <Pagination page={list.params.page} limit={12} total={list.total} onChange={list.setPage} />
        </div>
      </section>
    </>
  );
}
