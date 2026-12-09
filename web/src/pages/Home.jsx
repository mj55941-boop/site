import { Link } from 'react-router-dom';
import {
  ArrowLeft, Sparkles, Lightbulb, PenLine, Handshake, ShieldCheck, CalendarDays,
} from 'lucide-react';
import { api } from '../lib/api';
import { useFetch } from '../lib/hooks';
import { useSite } from '../lib/site';
import { Seo } from '../components/Seo';
import { PersepolisScene, WingedDivider } from '../components/art/Art';
import { GateCanvas } from '../components/art/GateCanvas';
import { Button, Alert, Spinner } from '../components/ui';
import { SectionHeading } from '../components/PageHero';
import {
  CategoryCard, CourseCard, EventCard, JobCard, ArticleCard, StatStrip,
} from '../components/cards';

function HeroSkeleton() {
  return (
    <div className="container-page py-16">
      <div className="h-4 w-40 animate-pulse rounded bg-sand-200" />
      <div className="mt-5 h-14 w-3/4 animate-pulse rounded bg-sand-200" />
      <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-sand-200" />
      <div className="mt-8 flex gap-3">
        <div className="h-12 w-36 animate-pulse rounded-lg bg-sand-200" />
        <div className="h-12 w-40 animate-pulse rounded-lg bg-sand-200" />
      </div>
    </div>
  );
}

export default function Home() {
  const { settings } = useSite();
  const { data, loading, error } = useFetch(() => api.get('/api/home'), [], null);

  return (
    <>
      <Seo
        title="از دل تاریخ، به سوی آینده"
        description="کانون نوین؛ فضایی برای یادگیری، آفرینش و تجربه. دوره‌ها و کارگاه‌های آموزشی، رویدادها و اردوها، فرصت‌های شغلی و مشارکت اعضا."
      />

      {/* ------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-sand-100">
        <GateCanvas className="absolute inset-0 size-full" mode="hero" />
        <div className="absolute inset-0 bg-gradient-to-l from-navy-950 via-navy-950/85 to-navy-950/35" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-navy-950 to-transparent" />
        <div className="container-page relative py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-caption font-semibold text-gold-300">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {settings?.tagline || 'از دل تاریخ، به سوی آینده'}
            </p>
            <h1 className="mt-5 text-balance text-display-lg font-extrabold text-sand-50">
              ایده‌ها را به تجربه تبدیل کن
            </h1>
            <p className="mt-5 max-w-xl text-[1.0625rem] leading-9 text-sand-100/80 sm:text-lg">
              در کانون نوین، فرصت یادگیری، کشف استعدادها، تجربه فعالیت‌های فرهنگی و ساختن مسیرهای تازه را کنار هم قرار می‌دهیم.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button to="/events" variant="gold" size="lg">
                مشاهده رویدادها
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Button>
              <Button to="/courses" variant="onDark" size="lg">کشف فرصت‌های آموزشی</Button>
              <Button to="/membership" variant="ghost" size="lg" className="text-sand-100 hover:bg-white/10">
                عضویت در کانون
              </Button>
            </div>
            <Link
              to="/intro"
              className="mt-8 inline-flex items-center gap-2 text-caption font-semibold text-gold-300 hover:text-gold-200"
            >
              <span className="flex size-7 items-center justify-center rounded-full border border-gold-400/50">
                <Sparkles className="size-3.5" aria-hidden="true" />
              </span>
              تجربه سینمایی پرسپولیس را ببینید
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Stats */}
      <div className="container-page relative z-10 -mt-8">
        {loading ? (
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl2 border border-sand-200 bg-sand-200 sm:grid-cols-4">
            {[0, 1, 2, 3].map((item) => <div key={item} className="h-20 animate-pulse bg-white" />)}
          </div>
        ) : (
          <StatStrip
            items={[
              { label: 'رویداد فعال', value: data?.stats?.events || 0 },
              { label: 'دوره آموزشی', value: data?.stats?.courses || 0 },
              { label: 'مقاله منتشرشده', value: data?.stats?.articles || 0 },
              { label: 'عضو کانون', value: data?.stats?.members || 0 },
            ]}
          />
        )}
      </div>

      {error && (
        <div className="container-page mt-10">
          <Alert tone="danger" title="بارگذاری صفحه ممکن نشد">{error}</Alert>
        </div>
      )}

      {loading && !data && (
        <div className="container-page"><HeroSkeleton /></div>
      )}

      {data && (
        <>
          {/* ------------------------------------------------------ Categories */}
          <section className="container-page py-16 sm:py-20">
            <SectionHeading
              eyebrow="حوزه‌های فعالیت"
              title="شش مسیر برای شروع"
              description="هر بخش، دروازه‌ای مستقل به برنامه‌ها و فرصت‌های کانون نوین است."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.categories.map((category, index) => (
                <CategoryCard key={category.id} category={category} index={index} />
              ))}
            </div>
          </section>

          {/* ---------------------------------------------------------- Events */}
          <section className="border-y border-sand-200 bg-white">
            <div className="container-page py-16 sm:py-20">
              <SectionHeading
                eyebrow="در پیش رو"
                title="رویدادهای نزدیک"
                description="نشست‌ها، کارگاه‌ها و اردوهای پیش‌رو را ببینید و جای خود را رزرو کنید."
                action={<Button to="/events" variant="outline">همه رویدادها</Button>}
              />
              {data.events.length ? (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {data.events.map((event) => <EventCard key={event.id} event={event} />)}
                </div>
              ) : (
                <p className="rounded-xl2 border border-dashed border-sand-300 bg-sand-50 p-8 text-center text-sm text-ink/60">
                  در حال حاضر رویداد فعالی ثبت نشده است.
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to="/workshops" variant="ghost" size="sm">کارگاه‌ها</Button>
                <Button to="/trips" variant="ghost" size="sm">اردوها</Button>
                <Button to="/events/calendar" variant="ghost" size="sm">
                  <CalendarDays className="size-4" aria-hidden="true" /> تقویم رویدادها
                </Button>
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------- Courses */}
          <section className="container-page py-16 sm:py-20">
            <SectionHeading
              eyebrow="آموزش"
              title="دوره‌های تازه"
              description="حضوری، آنلاین و ترکیبی؛ با ظرفیت محدود و ثبت‌نام آنلاین."
              action={<Button to="/courses" variant="outline">همه دوره‌ها</Button>}
            />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.courses.map((course) => <CourseCard key={course.id} course={course} />)}
            </div>
          </section>

          {/* ----------------------------------------------------- Opportunities */}
          <section className="border-y border-sand-200 bg-white">
            <div className="container-page py-16 sm:py-20">
              <SectionHeading
                eyebrow="کار و مهارت"
                title="فرصت‌های تازه"
                description="موقعیت‌های شغلی، کارآموزی، داوطلبی و مهارت‌آموزی؛ تنها آگهی‌های فعال نمایش داده می‌شوند."
                action={<Button to="/opportunities" variant="outline">همه فرصت‌ها</Button>}
              />
              {settings?.demo_notice && (
                <Alert tone="warning" className="mb-6">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    {settings.demo_notice} آگهی‌های نمونه با برچسب «محتوای نمونه» مشخص شده‌اند.
                  </span>
                </Alert>
              )}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.jobs.map((job) => <JobCard key={job.id} job={job} />)}
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------- Articles */}
          <section className="container-page py-16 sm:py-20">
            <SectionHeading
              eyebrow="مجله نوین"
              title="خواندنی‌های تازه"
              description="یادداشت‌هایی درباره هنر و ادبیات، سواد رسانه‌ای و فرهنگ دیجیتال."
              action={<Button to="/magazine" variant="outline">همه مقاله‌ها</Button>}
            />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.articles.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          </section>

          {/* ---------------------------------------------------- Participation */}
          <section className="relative overflow-hidden bg-navy-900 text-sand-100">
            <div className="absolute inset-0 opacity-30">
              <PersepolisScene className="size-full" variant="band" />
            </div>
            <div className="container-page relative py-16 sm:py-20">
              <div className="max-w-2xl">
                <p className="eyebrow text-gold-300">مشارکت</p>
                <h2 className="mt-3 text-display font-extrabold text-sand-50">تو هم بخشی از نوین باش</h2>
                <p className="mt-4 text-[1.0625rem] leading-8 text-sand-100/75">
                  کانون نوین با ایده‌ها و اثرهای اعضا ساخته می‌شود. پیشنهاد یک رویداد، ارسال نوشته یا اعلام آمادگی برای همکاری،
                  همه از همین‌جا شروع می‌شود.
                </p>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {[
                  { icon: Lightbulb, title: 'ارسال ایده', text: 'ایده‌ی رویداد، کارگاه یا پروژه‌ی فرهنگی خود را ثبت کنید.', to: '/submit-idea' },
                  { icon: PenLine, title: 'ارسال اثر', text: 'نوشته، شعر یا اثر هنری خود را برای بررسی بفرستید.', to: '/submit-work' },
                  { icon: Handshake, title: 'همکاری با ما', text: 'برای نوشتن، عکاسی، طراحی یا آموزش اعلام آمادگی کنید.', to: '/participation' },
                ].map(({ icon: Icon, title, text, to }) => (
                  <Link
                    key={to}
                    to={to}
                    className="group rounded-xl2 border border-white/12 bg-white/[0.04] p-6 transition-colors hover:border-gold-400/40 hover:bg-white/[0.07]"
                  >
                    <Icon className="size-7 text-gold-400" aria-hidden="true" />
                    <h3 className="mt-4 text-lg font-bold text-sand-50">{title}</h3>
                    <p className="mt-2 text-sm leading-7 text-sand-100/70">{text}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-caption font-semibold text-gold-300">
                      شروع کنید
                      <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
              <WingedDivider className="mt-12 h-5 w-full text-gold-400/40" />
            </div>
          </section>

          {/* ------------------------------------------------------------- CTA */}
          <section className="container-page py-16 sm:py-20">
            <div className="rounded-xl2 border border-sand-200 bg-white p-8 text-center sm:p-12">
              <p className="eyebrow justify-center">آغاز مسیر</p>
              <h2 className="mt-3 text-heading font-extrabold text-navy-900">حساب کاربری بسازید و مسیر خود را شروع کنید</h2>
              <p className="mx-auto mt-3 max-w-xl text-[15px] leading-8 text-ink/65">
                با عضویت، در رویدادها ثبت‌نام می‌کنید، وضعیت ایده‌ها و آثار خود را می‌بینید و موارد دلخواه را ذخیره می‌کنید.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button to="/membership" size="lg">عضویت در کانون</Button>
                <Button to="/about" variant="outline" size="lg">درباره نوین</Button>
              </div>
            </div>
          </section>
        </>
      )}

      {loading && data && <Spinner />}
    </>
  );
}
