import { useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useList } from '../lib/useList';
import { JOB_TYPES } from '../lib/categories';
import { useSite } from '../lib/site';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import {
  Alert, Button, EmptyState, Input, Select, Spinner, Pagination,
} from '../components/ui';
import { JobCard } from '../components/cards';

export default function Opportunities() {
  const { settings } = useSite();
  const list = useList('/api/jobs', { limit: 9 });
  const [term, setTerm] = useState('');

  const submitSearch = (event) => {
    event.preventDefault();
    list.update({ q: term.trim() });
  };

  return (
    <>
      <Seo
        title="فرصت‌های شغلی و مهارت‌آموزی"
        description="موقعیت‌های شغلی، کارآموزی، داوطلبی و مهارت‌آموزی؛ آگهی‌های فعال با مهلت مشخص."
      />
      <PageHero
        eyebrow="کار و مهارت"
        title="فرصت‌های شغلی و مهارت‌آموزی"
        description="آگهی‌های فعال، با نوع همکاری، مکان، مهلت درخواست و وضعیت راستی‌آزمایی."
        breadcrumb={[{ label: 'فرصت‌ها' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Button to="/participation" variant="gold" size="md">اعلام آمادگی همکاری</Button>
          <Button to="/courses" variant="onDark" size="md">دوره‌های مهارت‌آموزی</Button>
        </div>
      </PageHero>

      <section className="container-page py-12">
        <Alert tone="warning" className="mb-6">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            {settings?.demo_notice || 'بخشی از محتوای این سایت نمونه است.'} آگهی‌های نمایش‌داده‌شده نمونه‌اند و لینک درخواست واقعی ندارند.
          </span>
        </Alert>

        <div className="rounded-xl2 border border-sand-200 bg-white p-4 sm:p-5">
          <form onSubmit={submitSearch} className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <label htmlFor="job-q" className="sr-only">جست‌وجو در فرصت‌ها</label>
              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
                <Input
                  id="job-q"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="عنوان یا سازمان…"
                  className="pr-9"
                />
              </div>
            </div>
            <div className="md:col-span-4">
              <label htmlFor="job-type" className="sr-only">نوع فرصت</label>
              <Select
                id="job-type"
                value={list.params.type || ''}
                onChange={(event) => list.update({ type: event.target.value })}
              >
                <option value="">همه انواع</option>
                {JOB_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full">جست‌وجو</Button>
            </div>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-sand-200 pt-3">
            <label className="inline-flex items-center gap-2 text-sm text-ink/70">
              <input
                type="checkbox"
                checked={list.params.remote === '1'}
                onChange={(event) => list.update({ remote: event.target.checked ? '1' : '' })}
                className="size-4 accent-[#12294E]"
              />
              فقط دورکاری
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-ink/70">
              <input
                type="checkbox"
                checked={list.params.includeExpired === '1'}
                onChange={(event) => list.update({ includeExpired: event.target.checked ? '1' : '' })}
                className="size-4 accent-[#12294E]"
              />
              نمایش آگهی‌های منقضی‌شده
            </label>
          </div>
        </div>

        <div className="mt-8">
          {list.loading && <Spinner />}
          {list.error && <Alert tone="danger">{list.error}</Alert>}
          {!list.loading && !list.items.length && (
            <EmptyState
              title="فرصت فعالی پیدا نشد"
              description="با تغییر فیلترها دوباره بررسی کنید؛ آگهی‌های منقضی‌شده به‌طور پیش‌فرض نمایش داده نمی‌شوند."
            />
          )}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {list.items.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
          <Pagination page={list.params.page} limit={9} total={list.total} onChange={list.setPage} />
        </div>
      </section>
    </>
  );
}
