import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../lib/api';
import { useList } from '../lib/useList';
import { COURSE_LEVELS, COURSE_MODES } from '../lib/categories';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import {
  Alert, Button, EmptyState, Input, Select, Spinner, Pagination,
} from '../components/ui';
import { CourseCard } from '../components/cards';

export default function Courses() {
  const list = useList('/api/courses', { limit: 9 });
  const [term, setTerm] = useState('');

  const submitSearch = (event) => {
    event.preventDefault();
    list.update({ q: term.trim() });
  };

  return (
    <>
      <Seo
        title="دوره‌های آموزشی"
        description="دوره‌های حضوری، آنلاین و ترکیبی کانون نوین در حوزه هنر و ادبیات، سواد رسانه‌ای و مهارت‌های فرهنگی."
      />
      <PageHero
        eyebrow="آموزش"
        title="دوره‌ها و کارگاه‌های آموزشی"
        description="یادگیری گام‌به‌گام با تمرین و بازخورد؛ در سه شیوه حضوری، آنلاین و ترکیبی."
        breadcrumb={[{ label: 'دوره‌ها' }]}
      />

      <section className="container-page py-12">
        <div className="rounded-xl2 border border-sand-200 bg-white p-4 sm:p-5">
          <form onSubmit={submitSearch} className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label htmlFor="course-q" className="sr-only">جست‌وجو در دوره‌ها</label>
              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
                <Input
                  id="course-q"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="نام دوره یا مدرس…"
                  className="pr-9"
                />
              </div>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="course-level" className="sr-only">سطح</label>
              <Select
                id="course-level"
                value={list.params.level || ''}
                onChange={(event) => list.update({ level: event.target.value })}
              >
                <option value="">همه سطوح</option>
                {COURSE_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
              </Select>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="course-mode" className="sr-only">شیوه برگزاری</label>
              <Select
                id="course-mode"
                value={list.params.mode || ''}
                onChange={(event) => list.update({ mode: event.target.value })}
              >
                <option value="">همه شیوه‌ها</option>
                {COURSE_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
              </Select>
            </div>
            <div className="md:col-span-1">
              <Button type="submit" className="w-full" aria-label="اعمال جست‌وجو">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </div>

        <div className="mt-8">
          {list.loading && <Spinner />}
          {list.error && <Alert tone="danger">{list.error}</Alert>}
          {!list.loading && !list.items.length && (
            <EmptyState
              title="دوره‌ای با این مشخصات پیدا نشد"
              description="فیلترها را تغییر دهید یا همه دوره‌ها را ببینید."
              action={<Button variant="outline" onClick={() => { setTerm(''); list.update({ q: '', level: '', mode: '' }); }}>حذف فیلترها</Button>}
            />
          )}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {list.items.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
          <Pagination page={list.params.page} limit={9} total={list.total} onChange={list.setPage} />
        </div>
      </section>
    </>
  );
}
