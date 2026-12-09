import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { AuthForm } from '../components/AuthForm';
import { Seo } from '../components/Seo';
import { Spinner } from '../components/ui';
import { Logo } from '../components/art/Art';

export default function Login() {
  const { user, ready } = useAuth();
  if (!ready) return <div className="container-page py-16"><Spinner /></div>;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <>
      <Seo title="ورود به حساب" description="ورود به حساب کاربری کانون نوین." noIndex />
      <section className="container-page flex min-h-[70vh] items-center py-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <Logo className="size-12" />
            <h1 className="mt-4 text-heading font-extrabold text-navy-900">ورود به حساب کاربری</h1>
            <p className="mt-2 text-sm leading-7 text-ink/60">
              برای ثبت‌نام در رویدادها، ارسال ایده و پیگیری درخواست‌ها وارد شوید.
            </p>
          </div>
          <div className="rounded-xl2 border border-sand-200 bg-white p-6 sm:p-7">
            <AuthForm mode="login" />
          </div>
        </div>
      </section>
    </>
  );
}
