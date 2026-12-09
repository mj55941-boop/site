import { Link, useLocation } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Button, Spinner } from './ui';

/** Renders children only for signed-in visitors; otherwise a Persian sign-in prompt. */
export function AuthGate({ children, title = 'برای ادامه وارد شوید', description }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <div className="container-page"><Spinner /></div>;

  if (!user) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg rounded-xl2 border border-sand-200 bg-white p-8 text-center">
          <LockKeyhole className="mx-auto size-9 text-gold-500" aria-hidden="true" />
          <h2 className="mt-4 text-heading font-extrabold text-navy-900">{title}</h2>
          <p className="mt-3 text-sm leading-8 text-ink/65">
            {description || 'این بخش مخصوص اعضای کانون نوین است. با حساب خود وارد شوید یا حساب تازه بسازید.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button to="/login" state={{ from: location.pathname }}>ورود به حساب</Button>
            <Button to="/register" variant="outline">عضویت در کانون</Button>
          </div>
          <p className="mt-5 text-caption text-ink/50">
            یا <Link to="/" className="underline">به صفحه اصلی</Link> بازگردید.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
