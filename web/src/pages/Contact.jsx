import { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { api } from '../lib/api';
import { useSite } from '../lib/site';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import {
  Alert, Button, Field, Input, Textarea,
} from '../components/ui';

export default function Contact() {
  const { settings } = useSite();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ loading: false, error: '', success: '' });

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'نام را وارد کنید.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'نشانی رایانامه معتبر نیست.';
    if (form.message.trim().length < 10) next.message = 'متن پیام را کامل‌تر بنویسید.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setState({ loading: true, error: '', success: '' });
    try {
      const data = await api.post('/api/contact', form);
      setState({ loading: false, error: '', success: data.message });
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  const hasDetails = settings?.contact_email || settings?.contact_phone || settings?.contact_address;

  return (
    <>
      <Seo title="تماس با ما" description="راه‌های ارتباط با کانون نوین و فرم ارسال پیام." />
      <PageHero
        eyebrow="ارتباط"
        title="تماس با کانون نوین"
        description="برای پرسش درباره دوره‌ها، رویدادها، همکاری یا هر موضوع دیگر با ما در تماس باشید."
        breadcrumb={[{ label: 'تماس با ما' }]}
        compact
      />

      <section className="container-page py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-heading font-extrabold text-navy-900">راه‌های ارتباطی</h2>
            <ul className="mt-6 space-y-4">
              {settings?.contact_address && (
                <li className="flex items-start gap-3 rounded-xl border border-sand-200 bg-white p-4">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-gold-500" aria-hidden="true" />
                  <div>
                    <p className="text-caption text-ink/55">نشانی</p>
                    <p className="mt-0.5 text-sm text-navy-900">{settings.contact_address}</p>
                  </div>
                </li>
              )}
              {settings?.contact_phone && (
                <li className="flex items-start gap-3 rounded-xl border border-sand-200 bg-white p-4">
                  <Phone className="mt-0.5 size-5 shrink-0 text-gold-500" aria-hidden="true" />
                  <div>
                    <p className="text-caption text-ink/55">تلفن</p>
                    <a href={`tel:${settings.contact_phone}`} dir="ltr" className="mt-0.5 block text-sm text-navy-900 hover:text-lapis">
                      {settings.contact_phone}
                    </a>
                  </div>
                </li>
              )}
              {settings?.contact_email && (
                <li className="flex items-start gap-3 rounded-xl border border-sand-200 bg-white p-4">
                  <Mail className="mt-0.5 size-5 shrink-0 text-gold-500" aria-hidden="true" />
                  <div>
                    <p className="text-caption text-ink/55">رایانامه</p>
                    <a href={`mailto:${settings.contact_email}`} dir="ltr" className="mt-0.5 block text-sm text-navy-900 hover:text-lapis">
                      {settings.contact_email}
                    </a>
                  </div>
                </li>
              )}
            </ul>
            {!hasDetails && (
              <Alert tone="info" className="mt-4">
                اطلاعات تماس رسمی هنوز توسط مدیران ثبت نشده است. پیام شما از طریق فرم ثبت می‌شود و در بخش مدیریت قابل مشاهده است.
              </Alert>
            )}
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={submit} className="space-y-5 rounded-xl2 border border-sand-200 bg-white p-6 sm:p-8" noValidate>
              <h2 className="text-lg font-bold text-navy-900">ارسال پیام</h2>
              {state.error && <Alert tone="danger">{state.error}</Alert>}
              {state.success && <Alert tone="success">{state.success}</Alert>}

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="نام" htmlFor="contact-name" required error={errors.name}>
                  <Input
                    id="contact-name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    invalid={Boolean(errors.name)}
                    autoComplete="name"
                  />
                </Field>
                <Field label="نشانی رایانامه" htmlFor="contact-email" required error={errors.email}>
                  <Input
                    id="contact-email"
                    type="email"
                    dir="ltr"
                    className="text-left"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    invalid={Boolean(errors.email)}
                    autoComplete="email"
                  />
                </Field>
              </div>

              <Field label="متن پیام" htmlFor="contact-message" required error={errors.message}>
                <Textarea
                  id="contact-message"
                  rows={6}
                  value={form.message}
                  onChange={(event) => setForm({ ...form, message: event.target.value })}
                  invalid={Boolean(errors.message)}
                />
              </Field>

              <Button type="submit" size="lg" loading={state.loading}>
                <Send className="size-4" aria-hidden="true" />
                ارسال پیام
              </Button>
              <p className="text-caption leading-6 text-ink/50">
                پیام شما در سامانه ثبت می‌شود؛ پاسخ‌گویی از طریق همان نشانی رایانامه انجام می‌شود.
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
