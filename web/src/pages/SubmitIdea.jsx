import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { api } from '../lib/api';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { AuthGate } from '../components/AuthGate';
import {
  Alert, Button, Field, Input, Select, Textarea,
} from '../components/ui';

const CATEGORIES = ['رویداد فرهنگی', 'کارگاه آموزشی', 'دوره آموزشی', 'اردو', 'پروژه فرهنگی', 'سایر'];

function IdeaForm() {
  const [form, setForm] = useState({
    title: '', category: CATEGORIES[0], description: '', audience: '', objectives: '', contact: '',
  });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ loading: false, error: '', success: '' });

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.title.trim().length < 4) next.title = 'عنوان ایده باید حداقل ۴ نویسه باشد.';
    if (form.description.trim().length < 20) next.description = 'توضیح ایده را کامل‌تر بنویسید (حداقل ۲۰ نویسه).';
    setErrors(next);
    if (Object.keys(next).length) return;

    setState({ loading: true, error: '', success: '' });
    try {
      await api.post('/api/ideas', form);
      setState({ loading: false, error: '', success: 'ایده شما ثبت شد و در انتظار بررسی مدیران است.' });
      setForm({ title: '', category: CATEGORIES[0], description: '', audience: '', objectives: '', contact: '' });
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 rounded-xl2 border border-gold-400/30 bg-gold-400/10 p-5">
        <p className="inline-flex items-center gap-2 text-sm font-bold text-navy-900">
          <Lightbulb className="size-4" aria-hidden="true" /> چه ایده‌ای در ذهن دارید؟
        </p>
        <p className="mt-2 text-sm leading-8 text-ink/70">
          ایده‌ی شما پس از بررسی، در جلسه‌ی ماهانه‌ی اعضا مطرح می‌شود. هرچه توضیح روشن‌تر باشد، بررسی سریع‌تر است.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-5 rounded-xl2 border border-sand-200 bg-white p-6 sm:p-8" noValidate>
        {state.error && <Alert tone="danger">{state.error}</Alert>}
        {state.success && (
          <Alert tone="success" title="ثبت شد">
            {state.success} می‌توانید وضعیت آن را در <a href="/dashboard" className="underline">داشبورد</a> ببینید.
          </Alert>
        )}

        <Field label="عنوان ایده" htmlFor="idea-title" required error={errors.title}>
          <Input id="idea-title" value={form.title} onChange={set('title')} invalid={Boolean(errors.title)} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="دسته‌بندی" htmlFor="idea-category" required>
            <Select id="idea-category" value={form.category} onChange={set('category')}>
              {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="مخاطب پیشنهادی" htmlFor="idea-audience" hint="مثلاً: نوجوانان ۱۳ تا ۱۷ سال">
            <Input id="idea-audience" value={form.audience} onChange={set('audience')} />
          </Field>
        </div>

        <Field label="توضیح ایده" htmlFor="idea-description" required error={errors.description}>
          <Textarea
            id="idea-description"
            rows={6}
            value={form.description}
            onChange={set('description')}
            invalid={Boolean(errors.description)}
            placeholder="ایده چیست، چرا مهم است و چطور اجرا می‌شود؟"
          />
        </Field>

        <Field label="اهداف پیشنهادی" htmlFor="idea-objectives" hint="هر هدف را در یک خط بنویسید.">
          <Textarea id="idea-objectives" rows={3} value={form.objectives} onChange={set('objectives')} />
        </Field>

        <Field label="اطلاعات تماس" htmlFor="idea-contact" hint="رایانامه یا شماره تماس برای هماهنگی.">
          <Input id="idea-contact" value={form.contact} onChange={set('contact')} dir="ltr" className="text-left" />
        </Field>

        <Button type="submit" size="lg" loading={state.loading}>ارسال ایده</Button>
      </form>
    </div>
  );
}

export default function SubmitIdea() {
  return (
    <>
      <Seo title="ارسال ایده" description="ایده‌ی رویداد، کارگاه یا پروژه فرهنگی خود را برای کانون نوین بفرستید." noIndex />
      <PageHero
        eyebrow="مشارکت"
        title="ارسال ایده"
        description="کانون نوین با ایده‌های اعضا ساخته می‌شود. ایده‌ی خود را ثبت کنید تا در جلسه‌ی اعضا بررسی شود."
        breadcrumb={[{ label: 'ارسال ایده' }]}
        compact
      />
      <section className="container-page py-12">
        <AuthGate title="برای ارسال ایده وارد شوید">
          <IdeaForm />
        </AuthGate>
      </section>
    </>
  );
}
