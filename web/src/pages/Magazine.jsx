import { useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../lib/api';
import { useList } from '../lib/useList';
import { useFetch } from '../lib/hooks';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import {
  Alert, Button, EmptyState, Input, Spinner, Pagination, Tabs,
} from '../components/ui';
import { ArticleCard } from '../components/cards';

export default function Magazine() {
  const list = useList('/api/articles', { limit: 9 });
  const { data: categories } = useFetch(() => api.get('/api/categories'), [], []);
  const [term, setTerm] = useState('');

  const editorial = (categories || []).filter((item) => ['arts', 'media-literacy'].includes(item.slug));

  const tabs = [
    { value: '', label: 'همه مقاله‌ها' },
    ...editorial.map((item) => ({ value: item.slug, label: item.title })),
  ];

  const submitSearch = (event) => {
    event.preventDefault();
    list.update({ q: term.trim() });
  };

  return (
    <>
      <Seo
        title="مجله نوین"
        description="یادداشت‌ها و مقاله‌های کانون نوین درباره هنر و ادبیات، سواد رسانه‌ای، کتاب و خواندن، و فرهنگ دیجیتال."
      />
      <PageHero
        eyebrow="مجله"
        title="مجله نوین"
        description="یادداشت‌هایی درباره هنر و ادبیات، سواد رسانه‌ای، کتاب و خواندن، و تجربه‌های جامعه‌ی فرهنگی."
        breadcrumb={[{ label: 'مجله' }]}
      />

      <section className="container-page py-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            items={tabs}
            value={list.params.category || ''}
            onChange={(value) => list.update({ category: value })}
            className="flex-1 border-b-0"
          />
          <form onSubmit={submitSearch} className="flex gap-2 lg:w-72">
            <label htmlFor="magazine-q" className="sr-only">جست‌وجو در مقاله‌ها</label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
              <Input
                id="magazine-q"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="جست‌وجو…"
                className="pr-9"
              />
            </div>
            <Button type="submit" variant="outline">بگرد</Button>
          </form>
        </div>

        <div className="mt-8">
          {list.loading && <Spinner />}
          {list.error && <Alert tone="danger">{list.error}</Alert>}
          {!list.loading && !list.items.length && (
            <EmptyState
              title="مقاله‌ای پیدا نشد"
              description="عبارت جست‌وجو یا دسته را تغییر دهید."
              action={<Button variant="outline" onClick={() => { setTerm(''); list.update({ q: '', category: '' }); }}>نمایش همه</Button>}
            />
          )}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {list.items.map((article, index) => (
              <ArticleCard key={article.id} article={article} featured={index === 0 && list.params.page === 1} />
            ))}
          </div>
          <Pagination page={list.params.page} limit={9} total={list.total} onChange={list.setPage} />
        </div>
      </section>
    </>
  );
}
