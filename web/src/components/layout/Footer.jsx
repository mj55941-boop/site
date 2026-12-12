import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Instagram, Send, Linkedin, Youtube, Mail, MapPin, Phone, Loader2,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useSite } from '../../lib/site';
import { Logo, WingedDivider } from '../art/Art';

const QUICK = [
  { label: 'درباره نوین', to: '/about' },
  { label: 'دوره‌های آموزشی', to: '/courses' },
  { label: 'رویدادها', to: '/events' },
  { label: 'فرصت‌های شغلی', to: '/opportunities' },
  { label: 'مجله', to: '/magazine' },
];

const PARTICIPATE = [
  { label: 'عضویت در کانون', to: '/membership' },
  { label: 'ارسال ایده', to: '/submit-idea' },
  { label: 'ارسال اثر', to: '/submit-work' },
  { label: 'همکاری با ما', to: '/participation' },
  { label: 'تجربه سینمایی', to: '/intro' },
];

function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ loading: false, message: '', error: '' });

  const submit = async (event) => {
    event.preventDefault();
    setState({ loading: true, message: '', error: '' });
    try {
      const data = await api.post('/api/newsletter', { email });
      setState({ loading: false, message: data.message, error: '' });
      setEmail('');
    } catch (err) {
      setState({ loading: false, message: '', error: err.message });
    }
  };

  return (
    <form onSubmit={submit} className="mt-4">
      <label htmlFor="newsletter-email" className="block text-sm font-semibold text-sand-100">
        عضویت در خبرنامه
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="نشانی رایانامه"
          className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm text-sand-50 placeholder:text-sand-100/40 focus:border-gold-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state.loading}
          className="flex items-center gap-1.5 rounded-lg bg-gold-400 px-3.5 py-2 text-sm font-bold text-navy-950 hover:bg-gold-300 disabled:opacity-60"
        >
          {state.loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          عضویت
        </button>
      </div>
      {state.message && <p className="mt-2 text-caption text-gold-300" role="status">{state.message}</p>}
      {state.error && <p className="mt-2 text-caption text-red-300" role="alert">{state.error}</p>}
    </form>
  );
}

export function Footer() {
  const { settings } = useSite();
  const socials = [
    { href: settings?.social_instagram, icon: Instagram, label: 'اینستاگرام' },
    { href: settings?.social_telegram, icon: Send, label: 'تلگرام' },
    { href: settings?.social_linkedin, icon: Linkedin, label: 'لینکدین' },
    { href: settings?.social_youtube, icon: Youtube, label: 'یوتیوب' },
  ].filter((item) => item.href);

  return (
    <footer className="mt-24 bg-navy-950 text-sand-100">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <Logo className="size-11" />
              <div>
                <p className="text-lg font-extrabold text-sand-50">{settings?.site_name || 'کانون نوین'}</p>
                <p className="text-[11px] tracking-wide text-sand-100/50">{settings?.site_name_latin || 'Novin Cultural Center'}</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-8 text-sand-100/70">
              {settings?.footer_note || 'کانون نوین؛ جایی برای یادگیری، آفرینش و تجربه.'}
            </p>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-2">
                {socials.map(({ href, icon: Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-lg border border-white/15 text-sand-100/80 hover:border-gold-400/60 hover:text-gold-300"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <nav className="lg:col-span-2" aria-label="دسترسی سریع">
            <p className="text-sm font-bold text-sand-50">دسترسی سریع</p>
            <ul className="mt-4 space-y-2.5">
              {QUICK.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-sand-100/70 hover:text-gold-300">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-2" aria-label="مشارکت">
            <p className="text-sm font-bold text-sand-50">مشارکت</p>
            <ul className="mt-4 space-y-2.5">
              {PARTICIPATE.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-sand-100/70 hover:text-gold-300">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="text-sm font-bold text-sand-50">ارتباط با کانون</p>
            <ul className="mt-4 space-y-3 text-sm text-sand-100/70">
              {settings?.contact_address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <span>{settings.contact_address}</span>
                </li>
              )}
              {settings?.contact_phone && (
                <li className="flex items-center gap-2">
                  <Phone className="size-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <a href={`tel:${settings.contact_phone}`} dir="ltr" className="hover:text-gold-300">{settings.contact_phone}</a>
                </li>
              )}
              {settings?.contact_email && (
                <li className="flex items-center gap-2">
                  <Mail className="size-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <a href={`mailto:${settings.contact_email}`} dir="ltr" className="hover:text-gold-300">{settings.contact_email}</a>
                </li>
              )}
              {!settings?.contact_email && !settings?.contact_phone && !settings?.contact_address && (
                <li className="text-sand-100/50">
                  اطلاعات تماس رسمی پس از تأیید مدیر در همین بخش نمایش داده می‌شود.
                </li>
              )}
            </ul>
            <NewsletterForm />
          </div>
        </div>

        <WingedDivider className="mt-12 h-6 w-full text-gold-400/50" />

        <div className="mt-6 flex flex-col items-center justify-between gap-4 text-caption text-sand-100/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings?.site_name || 'کانون نوین'} — همه حقوق محفوظ است.</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <li><Link to="/faq" className="hover:text-gold-300">پرسش‌های متداول</Link></li>
            <li><Link to="/terms" className="hover:text-gold-300">قوانین و مقررات</Link></li>
            <li><Link to="/privacy" className="hover:text-gold-300">حریم خصوصی</Link></li>
            <li><Link to="/contact" className="hover:text-gold-300">تماس با ما</Link></li>
            <li><Link to="/wordpress" className="hover:text-gold-300">نسخهٔ وردپرس</Link></li>
          </ul>
        </div>
        {settings?.demo_notice && (
          <p className="mt-6 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-caption text-sand-100/55">
            {settings.demo_notice}
          </p>
        )}
      </div>
    </footer>
  );
}
