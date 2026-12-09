import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { Alert, Button, Spinner } from '../components/ui';

/** Renders an administrator-editable static page (terms, privacy, …). */
export default function StaticPage({ slug, fallbackTitle }) {
  const { data: page, loading, error } = useFetch(() => api.get(`/api/pages/${slug}`), [slug], null);

  return (
    <>
      <Seo title={page?.title || fallbackTitle} description={`${page?.title || fallbackTitle} — کانون نوین`} />
      <PageHero
        eyebrow="اطلاعات"
        title={page?.title || fallbackTitle}
        breadcrumb={[{ label: page?.title || fallbackTitle }]}
        compact
      />
      <section className="container-page py-12">
        <div className="mx-auto max-w-3xl">
          {loading && <Spinner />}
          {error && (
            <>
              <Alert tone="danger">{error}</Alert>
              <Button to="/" variant="outline" className="mt-5">بازگشت به خانه</Button>
            </>
          )}
          {page && (
            <article className="prose-fa rounded-xl2 border border-sand-200 bg-white p-6 sm:p-10">
              {page.body.split('\n').filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              <p className="mt-8 border-t border-sand-200 pt-4 text-caption text-ink/45">
                این متن توسط مدیران سایت قابل ویرایش است.
              </p>
            </article>
          )}
        </div>
      </section>
    </>
  );
}
