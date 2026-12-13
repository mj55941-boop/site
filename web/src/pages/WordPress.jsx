import {
  Database, Download, Package, Puzzle, Clapperboard, CheckCircle2, AlertTriangle,
} from 'lucide-react';
import { Seo } from '../components/Seo';
import { PageHero, SectionHeading } from '../components/PageHero';

const PACKAGES = [
  {
    title: 'قالب «نوین»',
    file: 'novin-theme.zip',
    size: '۱٬۵ مگابایت',
    icon: Package,
    text: 'ظاهر کامل سایت: صفحهٔ نخست، دوره‌ها، رویدادها، فرصت‌ها، مجله، برگه‌ها و پردهٔ سینمایی ورود.',
    required: true,
  },
  {
    title: 'افزونهٔ حساب اعضا و ثبت‌نام دوره',
    file: 'novin-members-wordpress.zip',
    size: '۲۱ کیلوبایت',
    icon: Puzzle,
    text: 'عضویت، ورود، بازیابی گذرواژه، پیشخوان حساب کاربری و ثبت‌نام آنلاین دوره؛ بررسی درخواست‌ها در پیشخوان وردپرس و اطلاع‌رسانی رایانامه‌ای ثبت‌نام‌ها.',
    required: true,
  },
  {
    title: 'محتوای نمونه',
    file: 'novin-demo-content.xml',
    size: '۶۰ کیلوبایت',
    icon: Database,
    text: '۶ دوره، ۶ رویداد، ۶ فرصت، ۶ مقاله و برگه‌های سایت — همان محتوایی که در این دمو می‌بینید.',
    required: true,
  },
  {
    title: 'افزونهٔ پردهٔ سینمایی',
    file: 'novin-intro-wordpress.zip',
    size: '۱٬۵ مگابایت',
    icon: Clapperboard,
    text: 'اختیاری؛ اگر قالب دیگری دارید، با شورت‌کد [novin_intro] پردهٔ سینمایی را در هر برگه‌ای نمایش می‌دهد.',
    required: false,
  },
];

const STEPS = [
  {
    title: 'پیش‌نیاز',
    text: 'وردپرس ۶ به بالا و PHP ۷٫۴ یا تازه‌تر. پیشنهاد می‌کنیم نصب وردپرس را با زبان «فارسی» انجام دهید تا تاریخ‌ها و بخش پیشخوان فارسی باشد.',
  },
  {
    title: 'نصب قالب',
    text: 'پیشخوان ← نمایش ← پوسته‌ها ← افزودن پوستهٔ تازه ← بارگذاری پوسته ← فایل novin-theme.zip را انتخاب کنید ← اکنون نصب کن ← فعال‌سازی.',
  },
  {
    title: 'نصب افزونهٔ اعضا',
    text: 'پیشخوان ← افزونه‌ها ← افزودن افزونهٔ تازه ← بارگذاری افزونه ← فایل novin-members-wordpress.zip ← اکنون نصب کن ← فعال‌سازی. با فعال‌سازی، پنج برگهٔ «عضویت»، «ورود»، «حساب کاربری»، «بازیابی گذرواژه» و «تعیین گذرواژهٔ تازه» خودکار ساخته می‌شود.',
  },
  {
    title: 'درون‌ریزی محتوای نمونه',
    text: 'پیشخوان ← ابزارها ← درون‌ریزی ← «وردپرس» را نصب و اجرا کنید ← فایل novin-demo-content.xml را بارگذاری کنید. دوره‌ها، رویدادها، فرصت‌ها، مقاله‌ها و برگه‌ها با فیلدهای اطلاعاتی‌شان ساخته می‌شوند.',
  },
  {
    title: 'تنظیم برگهٔ مجله',
    text: 'پیشخوان ← تنظیمات ← خواندن ← در «برگهٔ نوشته‌ها» گزینهٔ «مجله» را انتخاب کنید. صفحهٔ نخست قالب خودکار نمایش داده می‌شود و نیازی به انتخاب برگهٔ نخست نیست.',
  },
  {
    title: 'منو و اطلاعات تماس',
    text: 'پیشخوان ← نمایش ← فهرست‌ها ← منوی «منوی اصلی» را بسازید (رویدادها، دوره‌ها، فرصت‌ها، مجله، دربارهٔ ما، تماس). سپس نمایش ← سفارشی‌سازی ← «اطلاعات کانون نوین» را با تلفن، رایانامه و نشانی واقعی پر کنید.',
  },
  {
    title: 'آزمودن ثبت‌نام',
    text: 'برگهٔ «عضویت» را باز کنید و یک حساب بسازید؛ بعد از عضویت به «حساب کاربری» می‌روید. در صفحهٔ یک دوره دکمهٔ «ثبت درخواست ثبت‌نام» را بزنید. درخواست در پیشخوان ← «ثبت‌نام‌ها» با وضعیت «در انتظار بررسی» دیده می‌شود و با تغییر وضعیت به «تأییدشده» یا «ردشده» به عضو نشان داده می‌شود.',
  },
];

const NOTES = [
  'افزونه با ثبت هر درخواست، به عضو و مدیر رایانامه می‌فرستد و نتیجهٔ بررسی را هم به عضو اطلاع می‌دهد؛ برای تحویل مطمئن، یک افزونهٔ SMTP نصب و تنظیم کنید.',
  'بازیابی گذرواژه در خود سایت انجام می‌شود: عضو پیوند تعیین گذرواژهٔ تازه را با رایانامه می‌گیرد و پیوند تا ۲۴ ساعت معتبر است.',
  'ظرفیت هر دوره از فیلد «ظرفیت» همان دوره خوانده می‌شود و با پر شدن، دکمهٔ ثبت‌نام بسته می‌شود.',
  'محتوای نمونه با برچسب «محتوای نمونه» مشخص شده است؛ پیش از انتشار، آن را با محتوای واقعی کانون جایگزین کنید.',
  'نشانی پیشخوان مدیریت: /wp-admin — پس از نصب، گذرواژهٔ مدیر را از ایمیل نصب یا از هاست بازیابی کنید.',
];

export default function WordPress() {
  return (
    <>
      <Seo
        title="نسخهٔ وردپرس کانون نوین"
        description="دریافت قالب و افزونه‌های وردپرس کانون نوین، محتوای نمونه و راهنمای نصب گام‌به‌گام."
      />
      <PageHero
        eyebrow="تحویل پروژه"
        title="همین دمو، به‌صورت سایت وردپرسی"
        description="همهٔ چیزهایی که در این دمو می‌بینید — از پردهٔ سینمایی تا ثبت‌نام دوره — در قالب و افزونهٔ وردپرس آماده است. فایل‌ها را از همین صفحه دریافت کنید و در چند دقیقه روی وردپرس خودتان بالا بیاورید."
        breadcrumb={[{ label: 'نسخهٔ وردپرس' }]}
        compact
      />

      <section className="container-page py-12">
        <SectionHeading
          eyebrow="دریافت فایل‌ها"
          title="بستهٔ کامل"
          description="دو فایل اصلی (قالب و افزونه) به‌همراه محتوای نمونه؛ فایل چهارم فقط برای قالب‌های دیگر لازم است."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {PACKAGES.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.file}
                href={`/downloads/${item.file}`}
                download
                className="group flex flex-col rounded-xl2 border border-sand-200 bg-white p-6 transition hover:border-gold-400 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-lg bg-navy-950 text-gold-300">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-sand-100 px-2.5 py-1 text-caption font-semibold text-ink/60">
                    {item.required ? 'ضروری' : 'اختیاری'}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-extrabold text-navy-900">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-ink/65">{item.text}</p>
                <div className="mt-5 flex items-center justify-between border-t border-sand-200 pt-4">
                  <span className="font-mono text-[13px] text-ink/55" dir="ltr">{item.file}</span>
                  <span className="flex items-center gap-1.5 text-sm font-bold text-lapis group-hover:text-gold-500">
                    <Download className="size-4" aria-hidden="true" />
                    {item.size}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="bg-sand-100/60 py-14">
        <div className="container-page">
          <SectionHeading
            eyebrow="راهنمای نصب"
            title="چطور بیاورمش روی وردپرس؟"
            description="هفت گام؛ برای هر گام فقط چند کلیک در پیشخوان وردپرس لازم است."
          />

          <ol className="space-y-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4 rounded-xl2 border border-sand-200 bg-white p-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy-950 text-sm font-extrabold text-gold-300">
                  {new Intl.NumberFormat('fa-IR').format(index + 1)}
                </span>
                <div>
                  <h3 className="text-[15px] font-extrabold text-navy-900">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-8 text-ink/70">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-heading font-extrabold text-navy-900">چه چیزی در وردپرس کار می‌کند؟</h2>
            <ul className="mt-5 space-y-3">
              {[
                'عضویت با نام، رایانامه و شمارهٔ تماس؛ ورود خودکار پس از عضویت',
                'پیشخوان عضو: ویرایش مشخصات، فهرست ثبت‌نام‌ها و وضعیت هر درخواست',
                'ثبت‌نام آنلاین دوره با کنترل ظرفیت و امکان لغو پیش از بررسی',
                'بررسی درخواست‌ها در پیشخوان وردپرس: در انتظار بررسی / تأییدشده / ردشده',
                'بازیابی گذرواژه در خود سایت و اطلاع‌رسانی رایانامه‌ای ثبت‌نام‌ها به عضو و مدیر',
                'مدیریت دوره‌ها، رویدادها و فرصت‌ها با فیلدهای اطلاعاتی آماده',
                'پردهٔ سینمایی تمام‌صفحه با نسخهٔ جانشین برای کاهش حرکت و مرورگرهای بدون WebGL',
              ].map((line) => (
                <li key={line} className="flex items-start gap-3 text-[15px] leading-8 text-ink/75">
                  <CheckCircle2 className="mt-1 size-5 shrink-0 text-success" aria-hidden="true" />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-xl2 border border-amber-300/60 bg-amber-50 p-6">
              <p className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
                <AlertTriangle className="size-4" aria-hidden="true" />
                پیش از انتشار بدانید
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-7 text-amber-900/85">
                {NOTES.map((note) => (
                  <li key={note} className="flex gap-2">
                    <span aria-hidden="true">•</span>
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
