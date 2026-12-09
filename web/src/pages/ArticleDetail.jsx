import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, User2 } from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { formatDate } from '../lib/format';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { Alert, Badge, Button, Spinner } from '../components/ui';
import { ArticleCard, SaveButton } from '../components/cards';
import { CategoryArt, WingedDivider } from '../components/art/Art';

export default function ArticleDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: article, loading, error } = useFetch(() => api.get(`/api/articles/${slug}`), [slug], null);
  const { data: related } = useFetch(
    () => (article?.category_slug
      ? api.get('/api/articles', { category: article.category_slug, limit: 3 })
      : Promise.resolve({ items: [] })),
    [article?.category_slug],
    { items: [] },
  );
  const [saved, setSaved] = useState(false);

  if (loading) return <div className="container-page"><Spinner /></div>;
  if (error) {
    return (
      <div className="container-page py-16">
        <Alert tone="danger" title="مقاله پیدا نشد">{error}</Alert>
        <Button to="/magazine" variant="outline" className="mt-5">بازگشت به مجله</Button>
      </div>
    );
  }

  const toggleSave = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/magazine/${slug}` } });
      return;
    }
    const data = await api.post('/api/saved/toggle', { item_type: 'article', item_id: article.id });
    setSaved(data.saved);
  };

  return (
    <>
      <Seo title={article.title} description={article.excerpt} type="article" />
      <PageHero
        eyebrow={article.category_title || 'مجله'}
        title={article.title}
        description={article.excerpt}
        breadcrumb={[{ label: 'مجله', to: '/magazine' }, { label: article.title }]}
        compact
      >
        <div className="flex flex-wrap items-center gap-4 text-caption text-sand-100/70">
          <span className="inline-flex items-center gap-1.5">
            <User2 className="size-3.5" aria-hidden="true" /> {article.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden="true" /> {formatDate(article.published_at)}
          </span>
          {article.is_demo && <Badge tone="gold">محتوای نمونه</Badge>}
        </div>
      </PageHero>

      <section className="container-page py-12">
        <div className="mx-auto max-w-3xl">
          <div className="overflow-hidden rounded-xl2 border border-sand-200">
            <CategoryArt
              motif={article.category_slug === 'media-literacy' ? 'signal' : 'book'}
              className="flex h-44 items-center justify-center"
            />
          </div>

          <article className="prose-fa mt-8">
            {(article.body || article.excerpt).split('\n').filter(Boolean).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </article>

          <WingedDivider className="mx-auto mt-10 h-5 w-56 text-gold-500/40" />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl2 border border-sand-200 bg-white p-5">
            <p className="text-sm text-ink/65">این یادداشت برای شما مفید بود؟ آن را ذخیره کنید.</p>
            <div className="flex gap-2">
              <SaveButton active={saved} onClick={toggleSave} label="ذخیره مقاله" />
              <Button to="/magazine" variant="outline" size="sm">بازگشت به مجله</Button>
            </div>
          </div>

          {related?.items?.filter((item) => item.slug !== article.slug).length > 0 && (
            <div className="mt-14">
              <h2 className="text-heading font-extrabold text-navy-900">بیشتر بخوانید</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {related.items
                  .filter((item) => item.slug !== article.slug)
                  .slice(0, 2)
                  .map((item) => <ArticleCard key={item.id} article={item} />)}
              </div>
              <p className="mt-6">
                <Link to="/magazine" className="text-sm font-semibold text-lapis hover:underline">
                  همه مقاله‌های مجله
                </Link>
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
