import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lightbulb, PenLine, Handshake, Camera, Palette, GraduationCap, Mic, HeartHandshake, ArrowLeft,
} from 'lucide-react';
import { api } from '../lib/api';
import { Seo } from '../components/Seo';
import { PageHero, SectionHeading } from '../components/PageHero';
import { AuthGate } from '../components/AuthGate';
import {
  Alert, Button, Field, Input, Select, Textarea,
} from '../components/ui';

const ROLES = [
  { value: 'سازماندهی رویداد', icon: Handshake },
  { value: 'نویسندگی و تحریریه', icon: PenLine },
  { value: 'عکاسی', icon: Camera },
  { value: 'طراحی گرافیک', icon: Palette },
  { value: 'آموزش', icon: GraduationCap },
  { value: 'تسهیلگری کارگاه', icon: Mic },
  { value: 'داوطلبی', icon: HeartHandshake },
  { value: 'سایر فعالیت‌های فرهنگی', icon: Lightbulb },
];

function ApplicationForm() {
  const [form, setForm] = useState({ role_type: ROLES[0].value, message: '', availability: '' });
  const [state, setState] = useState({ loading: false, error: '', success: '' });

  const submit = async (event) => {
    event.preventDefault();
    setState({ loading: true, error: '', success: '' });
    try {
      await api.post('/api/applications', form);
      setState({ loading: false, error: '', success: 'درخواست همکاری شما ثبت شد و در انتظار بررسی است.' });
      setForm({ role_type: ROLES[0].value, message: '', availability: '' });
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl2 border border-sand-200 bg-white p-6 sm:p-8">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.success && (
        <Alert tone="success" title="ثبت شد">
          {state.success} وضعیت آن را در <a href="/dashboard" className="underline">داشبورد</a> ببینید.
        </Alert>
      )}

      <Field label="نوع همکاری" htmlFor="apply-role" required>
        <Select
          id="apply-role"
          value={form.role_type}
          onChange={(event) => setForm({ ...form, role_type: event.target.value })}
        >
          {ROLES.map((role) => <option key={role.value} value={role.value}>{role.value}</option>)}
        </Select>
      </Field>

      <Field label="درباره خودتان و انگیزه همکاری" htmlFor="apply-message" hint="تجربه‌های مرتبط و آنچه می‌خواهید انجام دهید.">
        <Textarea
          id="apply-message"
          rows={5}
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
        />
      </Field>

      <Field label="زمان در دسترس" htmlFor="apply-availability" hint="مثلاً: هفته‌ای ۶ ساعت، آخر هفته‌ها.">
        <Input
          id="apply-availability"
          value={form.availability}
          onChange={(event) => setForm({ ...form, availability: event.target.value })}
        />
      </Field>

      <Button type="submit" size="lg" loading={state.loading}>ارسال درخواست همکاری</Button>
    </form>
  );
}

export default function Participation() {
  return (
    <>
      <Seo
        title="مشارکت و فعالیت‌های اعضا"
        description="تو هم بخشی از نوین باش؛ ارسال ایده، ارسال اثر و اعلام آمادگی برای همکاری در رویدادها، تحریریه، عکاسی، طراحی و آموزش."
      />
      <PageHero
        eyebrow="مشارکت"
        title="تو هم بخشی از نوین باش"
        description="کانون نوین با ایده‌ها، اثرها و همکاری اعضا ساخته می‌شود. هر مسیری که انتخاب کنید، از همین‌جا شروع می‌شود."
        breadcrumb={[{ label: 'مشارکت' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Button to="/submit-idea" variant="gold">ارسال ایده</Button>
          <Button to="/submit-work" variant="onDark">ارسال اثر</Button>
          <Button href="#apply" variant="onDark">اعلام آمادگی همکاری</Button>
        </div>
      </PageHero>

      <section className="container-page py-14">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Lightbulb, title: 'ایده', text: 'پیشنهاد رویداد، کارگاه یا پروژه فرهنگی.', to: '/submit-idea' },
            { icon: PenLine, title: 'اثر', text: 'شعر، داستان، یادداشت یا اثر هنری.', to: '/submit-work' },
            { icon: Handshake, title: 'همکاری', text: 'همراهی در اجرا، تحریریه، عکاسی و آموزش.', to: '#apply' },
          ].map(({ icon: Icon, title, text, to }) => (
            <Link
              key={title}
              to={to}
              className="group rounded-xl2 border border-sand-200 bg-white p-6 transition-shadow hover:shadow-soft"
            >
              <Icon className="size-7 text-gold-500" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-bold text-navy-900">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-ink/65">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-caption font-semibold text-gold-600">
                ادامه <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-16">
          <SectionHeading
            eyebrow="زمینه‌های همکاری"
            title="در چه زمینه‌هایی می‌توانید همراه ما باشید؟"
            description="لازم نیست حرفه‌ای باشید؛ آمادگی برای یادگیری و همراهی مهم‌تر است."
          />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map(({ value, icon: Icon }) => (
              <li key={value} className="flex items-center gap-2.5 rounded-xl border border-sand-200 bg-sand-50 px-4 py-3 text-sm text-navy-900">
                <Icon className="size-4 shrink-0 text-gold-500" aria-hidden="true" />
                {value}
              </li>
            ))}
          </ul>
        </div>

        <div id="apply" className="mt-16 scroll-mt-24">
          <SectionHeading eyebrow="فرم همکاری" title="اعلام آمادگی برای همکاری" />
          <div className="mx-auto max-w-3xl">
            <AuthGate title="برای ارسال درخواست همکاری وارد شوید">
              <ApplicationForm />
            </AuthGate>
          </div>
        </div>
      </section>
    </>
  );
}
