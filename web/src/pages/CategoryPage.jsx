import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { useList } from '../lib/useList';
import { Seo } from '../components/Seo';
import { PageHero, SectionHeading } from '../components/PageHero';
import {
  Alert, Button, EmptyState, Spinner, Pagination,
} from '../components/ui';
import { ArticleCard } from '../components/cards';
import { CategoryArt } from '../components/art/Art';

/**
 * Shared landing layout for the two editorial sections
 * (هنر و ادبیات / سواد رسانه‌ای).
 */
export default function CategoryPage({ slug, eyebrow, title, description, secondaryLinks = [] }) {
  const { data: categories } = useFetch(() => api.get('/api/categories'), [], []);
  const category = categories?.find((item) => item.slug === slug);
  const list = useList('/api/articles', { category: slug, limit: 6 });

  return (
    <>
      <Seo title={title} description={description} />
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumb={[{ label: title }]}
      >
        <div className="flex flex-wrap gap-3">
          <Button to="/magazine" variant="gold" size="md">مجله کامل</Button>
          {secondaryLinks.map((link) => (
            <Button key={link.to} to={link.to} variant="onDark" size="md">{link.label}</Button>
          ))}
        </div>
      </PageHero>

      <section className="container-page py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="overflow-hidden rounded-xl2 border border-sand-200 bg-white">
              <CategoryArt motif={category?.motif || 'book'} className="flex h-28 items-center justify-center" />
              <div className="p-6">
                <h2 className="text-lg font-bold text-navy-900">{category?.title || title}</h2>
                <p className="mt-2 text-sm leading-8 text-ink/70">{category?.description || description}</p>
                <div className="mt-5 space-y-2">
                  <p className="text-caption font-bold text-ink/45">مسیرهای مرتبط</p>
                  <ul className="space-y-1.5 text-sm">
                    <li><Link to="/magazine" className="text-lapis hover:underline">همه مقاله‌های مجله</Link></li>
                    <li><Link to="/courses" className="text-lapis hover:underline">دوره‌های آموزشی</Link></li>
                    <li><Link to="/submit-work" className="text-lapis hover:underline">ارسال اثر</Link></li>
                    <li><Link to="/events" className="text-lapis hover:underline">رویدادها</Link></li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl2 border border-gold-400/30 bg-gold-400/10 p-5">
              <p className="text-sm font-bold text-navy-900">آثار اعضا</p>
              <p className="mt-1.5 text-caption leading-6 text-ink/70">
                آثار ارسالی پس از بررسی مدیران در بخش‌های مرتبط منتشر می‌شوند. شما هم می‌توانید اثر خود را بفرستید.
              </p>
              <Link to="/submit-work" className="mt-3 inline-flex items-center gap-1 text-caption font-semibold text-gold-600">
                ارسال اثر <ArrowLeft className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <SectionHeading eyebrow="تازه‌ها" title="مقاله‌ها و یادداشت‌ها" />
            {list.loading && <Spinner />}
            {list.error && <Alert tone="danger">{list.error}</Alert>}
            {!list.loading && !list.items.length && (
              <EmptyState title="هنوز مقاله‌ای در این بخش منتشر نشده است" description="به‌زودی یادداشت‌های تازه اضافه می‌شود." />
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              {list.items.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
            <Pagination page={list.params.page} limit={6} total={list.total} onChange={list.setPage} />
          </div>
        </div>
      </section>
    </>
  );
}
