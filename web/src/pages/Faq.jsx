import { ChevronDown } from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { Alert, Button, Spinner } from '../components/ui';

export default function Faq() {
  const { data: faqs, loading, error } = useFetch(() => api.get('/api/faqs'), [], []);

  return (
    <>
      <Seo title="پرسش‌های متداول" description="پاسخ پرسش‌های رایج درباره عضویت، دوره‌ها، رویدادها و ارسال اثر در کانون نوین." />
      <PageHero
        eyebrow="راهنما"
        title="پرسش‌های متداول"
        description="پاسخ کوتاه به پرسش‌هایی که بیشتر پرسیده می‌شود."
        breadcrumb={[{ label: 'پرسش‌های متداول' }]}
        compact
      />

      <section className="container-page py-12">
        <div className="mx-auto max-w-3xl">
          {loading && <Spinner />}
          {error && <Alert tone="danger">{error}</Alert>}

          {!loading && !error && (
            <div className="divide-y divide-sand-200 overflow-hidden rounded-xl2 border border-sand-200 bg-white">
              {faqs.map((item) => (
                <details key={item.id} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy-900">
                    {item.question}
                    <ChevronDown className="size-4 shrink-0 text-ink/50 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="mt-3 text-sm leading-8 text-ink/70">{item.answer}</p>
                </details>
              ))}
            </div>
          )}

          <div className="mt-8 rounded-xl2 border border-sand-200 bg-sand-100/70 p-6 text-center">
            <p className="text-sm font-bold text-navy-900">پاسخ پرسش خود را پیدا نکردید؟</p>
            <p className="mt-1.5 text-sm text-ink/65">پیام بفرستید تا در اسرع وقت پاسخ بگیرید.</p>
            <Button to="/contact" variant="outline" className="mt-4">تماس با کانون</Button>
          </div>
        </div>
      </section>
    </>
  );
}
