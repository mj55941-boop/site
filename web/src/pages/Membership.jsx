import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { AuthForm } from '../components/AuthForm';
import { Button } from '../components/ui';

const BENEFITS = [
  'ثبت‌نام آنلاین در رویدادها، کارگاه‌ها و اردوها',
  'پیگیری وضعیت ثبت‌نام‌ها و درخواست‌های دوره',
  'ارسال ایده، اثر و درخواست همکاری',
  'ذخیره مقاله‌ها، دوره‌ها و فرصت‌ها',
  'دریافت اعلان‌های کانون درباره تغییرات برنامه‌ها',
];

export default function Membership() {
  const { user } = useAuth();

  return (
    <>
      <Seo
        title="عضویت در کانون"
        description="عضویت در کانون نوین؛ ثبت‌نام در رویدادها، ارسال ایده و اثر، و پیگیری درخواست‌ها."
      />
      <PageHero
        eyebrow="عضویت"
        title="عضویت در کانون نوین"
        description="یک حساب کاربری، مسیر شما به همه‌ی برنامه‌ها و فرصت‌های کانون."
        breadcrumb={[{ label: 'عضویت' }]}
      />

      <section className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="text-heading font-extrabold text-navy-900">با عضویت چه چیزی به دست می‌آورید؟</h2>
            <ul className="mt-6 space-y-3.5">
              {BENEFITS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-8 text-ink/75">
                  <CheckCircle2 className="mt-1 size-5 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-xl2 border border-sand-200 bg-white p-6">
              <p className="text-sm font-bold text-navy-900">عضویت رایگان است</p>
              <p className="mt-2 text-sm leading-8 text-ink/65">
                ساختن حساب هیچ هزینه‌ای ندارد. هزینه‌ی دوره‌ها و برخی رویدادها جداگانه و در صفحه‌ی همان برنامه اعلام می‌شود.
              </p>
            </div>

            <div className="mt-4 rounded-xl2 border border-sand-200 bg-sand-100/70 p-6">
              <p className="text-sm font-bold text-navy-900">حریم خصوصی شما</p>
              <p className="mt-2 text-sm leading-8 text-ink/65">
                اطلاعات پروفایل شما برای کاربران دیگر نمایش داده نمی‌شود. ایده‌ها و آثار ارسالی فقط برای مدیران قابل مشاهده‌اند
                تا زمان تأیید. جزئیات بیشتر در <a href="/privacy" className="text-lapis underline">سیاست حریم خصوصی</a> آمده است.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl2 border border-sand-200 bg-white p-6 sm:p-8">
              {user ? (
                <div className="text-center">
                  <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden="true" />
                  <h2 className="mt-4 text-xl font-extrabold text-navy-900">
                    {user.name}، شما عضو کانون هستید
                  </h2>
                  <p className="mt-2 text-sm leading-8 text-ink/65">
                    از داشبورد می‌توانید ثبت‌نام‌ها، درخواست‌ها، ایده‌ها و اعلان‌های خود را ببینید.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button to="/dashboard">رفتن به داشبورد</Button>
                    <Button to="/events" variant="outline">مشاهده رویدادها</Button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-extrabold text-navy-900">ساختن حساب کاربری</h2>
                  <p className="mt-1.5 text-sm text-ink/60">چند لحظه بیشتر طول نمی‌کشد.</p>
                  <div className="mt-6">
                    <AuthForm mode="register" />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
