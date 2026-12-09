import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Alert, Button, Field, Input } from './ui';

/** Shared Persian sign-in / sign-up form used by login, register and membership. */
export function AuthForm({ mode = 'login', onSuccess }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const isRegister = mode === 'register';
  const target = location.state?.from || '/dashboard';

  const validate = () => {
    const next = {};
    if (isRegister && form.name.trim().length < 2) next.name = 'نام را کامل وارد کنید.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'نشانی رایانامه معتبر نیست.';
    if (form.password.length < 8) next.password = 'گذرواژه باید حداقل ۸ نویسه باشد.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      if (isRegister) {
        await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      } else {
        await login(form.email.trim(), form.password);
      }
      onSuccess?.();
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {serverError && <Alert tone="danger">{serverError}</Alert>}

      {isRegister && (
        <Field label="نام و نام خانوادگی" htmlFor="auth-name" required error={errors.name}>
          <Input
            id="auth-name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            autoComplete="name"
            invalid={Boolean(errors.name)}
          />
        </Field>
      )}

      <Field label="نشانی رایانامه" htmlFor="auth-email" required error={errors.email}>
        <Input
          id="auth-email"
          type="email"
          dir="ltr"
          className="text-left"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          autoComplete="email"
          invalid={Boolean(errors.email)}
        />
      </Field>

      <Field
        label="گذرواژه"
        htmlFor="auth-password"
        required
        error={errors.password}
        hint={isRegister ? 'حداقل ۸ نویسه؛ ترکیبی از حرف و عدد.' : undefined}
      >
        <Input
          id="auth-password"
          type="password"
          dir="ltr"
          className="text-left"
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          invalid={Boolean(errors.password)}
        />
      </Field>

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        {isRegister ? 'ساختن حساب کاربری' : 'ورود به حساب'}
      </Button>

      <p className="text-center text-caption text-ink/60">
        {isRegister ? (
          <>حساب دارید؟ <Link to="/login" className="font-semibold text-lapis hover:underline">وارد شوید</Link></>
        ) : (
          <>حساب ندارید؟ <Link to="/register" className="font-semibold text-lapis hover:underline">عضویت در کانون</Link></>
        )}
      </p>
    </form>
  );
}
