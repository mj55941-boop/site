import { Link } from 'react-router-dom';
import { Compass, Users, Sparkles, BookOpen } from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { Seo } from '../components/Seo';
import { PageHero, SectionHeading } from '../components/PageHero';
import { PersepolisScene, WingedDivider } from '../components/art/Art';
import { Button, Spinner, Alert } from '../components/ui';
import { StatStrip } from '../components/cards';

const VALUES = [
  {
    icon: BookOpen,
    title: 'یادگیری مستمر',
    text: 'برنامه‌های آموزشی ما با تمرین و بازخورد همراه‌اند؛ نه فقط انتقال اطلاعات.',
  },
  {
    icon: Sparkles,
    title: 'آفرینش و بیان',
    text: 'فضایی برای انتشار اثر، خوانش جمعی و دیده‌شدن استعدادهای تازه فراهم می‌کنیم.',
  },
  {
    icon: Users,
    title: 'مشارکت اعضا',
    text: 'بخش بزرگی از برنامه‌ها با ایده و همکاری اعضا شکل می‌گیرد.',
  },
  {
    icon: Compass,
    title: 'پیوند با میراث',
    text: 'میراث فرهنگی را به زبان امروز روایت می‌کنیم؛ بدون اغراق و بدون تحریف.',
  },
];

export default function About() {
  const { data: page, loading, error } = useFetch(() => api.get('/api/pages/about'), [], null);
  const { data: stats } = useFetch(() => api.get('/api/home'), [], null);

  return (
    <>
      <Seo
        title="درباره کانون نوین"
        description="کانون نوین فضایی فرهنگی و آموزشی است که یادگیری، آفرینش هنری و تجربه مشترک را در کنار هم قرار می‌دهد."
      />
      <PageHero
        eyebrow="درباره ما"
        title="کانون نوین؛ جایی برای یادگیری، آفرینش و تجربه"
        description="ما میکوشیم میراث فرهنگی را به زبان نسل تازه روایت کنیم و در کنار آن، مهارت‌ها و فرصت‌های تازه بسازیم."
        breadcrumb={[{ label: 'درباره نوین' }]}
      />

      <section className="container-page py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">داستان ما</p>
            <h2 className="mt-2 text-heading font-extrabold text-navy-900">
              از دل تاریخ، به سوی آینده
            </h2>
            {loading && <Spinner />}
            {error && <Alert tone="danger" className="mt-5">{error}</Alert>}
            {page && (
              <div className="prose-fa mt-5">
                {page.body.split('\n').filter(Boolean).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl2 border border-sand-200">
              <PersepolisScene className="h-72 w-full" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950 to-transparent p-5">
                <p className="text-sm leading-7 text-sand-100/80">
                  «هر نسل، میراث را از نو روایت می‌کند؛ اگر روایت نباشد، میراث فقط سنگ است.»
                </p>
              </div>
            </div>
            {stats?.stats && (
              <div className="mt-6">
                <StatStrip
                  items={[
                    { label: 'رویداد', value: stats.stats.events },
                    { label: 'دوره', value: stats.stats.courses },
                    { label: 'مقاله', value: stats.stats.articles },
                    { label: 'عضو', value: stats.stats.members },
                  ]}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-y border-sand-200 bg-white">
        <div className="container-page py-14 sm:py-16">
          <SectionHeading eyebrow="اصول ما" title="چهار اصلی که برنامه‌ها را شکل می‌دهد" />
          <div className="grid gap-5 sm:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl2 border border-sand-200 bg-sand-50/60 p-6">
                <Icon className="size-7 text-gold-500" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-8 text-ink/70">{text}</p>
              </div>
            ))}
          </div>
          <WingedDivider className="mx-auto mt-10 h-5 w-64 text-gold-500/40" />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/courses">مشاهده دوره‌ها</Button>
            <Button to="/membership" variant="outline">عضویت در کانون</Button>
            <Link to="/contact" className="inline-flex items-center px-3 text-sm font-semibold text-lapis hover:underline">
              ارتباط با ما
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
