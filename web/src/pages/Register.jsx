import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { AuthForm } from '../components/AuthForm';
import { Seo } from '../components/Seo';
import { Spinner } from '../components/ui';
import { Logo } from '../components/art/Art';

export default function Register() {
  const { user, ready } = useAuth();
  if (!ready) return <div className="container-page py-16"><Spinner /></div>;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <>
      <Seo title="عضویت در کانون" description="ساختن حساب کاربری در کانون نوین؛ ثبت‌نام در رویدادها و پیگیری درخواست‌ها." />
      <section className="container-page flex min-h-[70vh] items-center py-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <Logo className="size-12" />
            <h1 className="mt-4 text-heading font-extrabold text-navy-900">ساختن حساب کاربری</h1>
            <p className="mt-2 text-sm leading-7 text-ink/60">
              با عضویت، در رویدادها ثبت‌نام می‌کنید و وضعیت ایده‌ها و آثار خود را می‌بینید.
            </p>
          </div>
          <div className="rounded-xl2 border border-sand-200 bg-white p-6 sm:p-7">
            <AuthForm mode="register" />
          </div>
          <p className="mt-4 text-center text-caption leading-6 text-ink/50">
            با ساختن حساب، <a href="/terms" className="underline">قوانین</a> و{' '}
            <a href="/privacy" className="underline">سیاست حریم خصوصی</a> را می‌پذیرید.
          </p>
        </div>
      </section>
    </>
  );
}
