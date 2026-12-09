import { useState } from 'react';
import { Paperclip, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { AuthGate } from '../components/AuthGate';
import {
  Alert, Button, Field, Input, Select, Textarea,
} from '../components/ui';

const CATEGORIES = ['شعر و داستان', 'نوشته و یادداشت', 'عکاسی', 'هنر تجسمی', 'طراحی و تصویرسازی', 'سایر'];
const MAX_SIZE = 5 * 1024 * 1024;

function WorkForm() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '', category: CATEGORIES[0], author: user?.name || '', description: '',
  });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ loading: false, error: '', success: '' });

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const onFile = (event) => {
    const selected = event.target.files?.[0] || null;
    if (selected && selected.size > MAX_SIZE) {
      setState({ loading: false, error: 'حجم فایل نباید بیش از ۵ مگابایت باشد.', success: '' });
      event.target.value = '';
      return;
    }
    setFile(selected);
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.title.trim().length < 3) next.title = 'عنوان اثر را وارد کنید.';
    if (form.description.trim().length < 20) next.description = 'توضیح اثر را کامل‌تر بنویسید (حداقل ۲۰ نویسه).';
    setErrors(next);
    if (Object.keys(next).length) return;

    setState({ loading: true, error: '', success: '' });
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      if (file) payload.append('file', file);
      await api.upload('/api/works', payload);
      setState({ loading: false, error: '', success: 'اثر شما ثبت شد و پس از بررسی مدیران منتشر می‌شود.' });
      setForm({ title: '', category: CATEGORIES[0], author: user?.name || '', description: '' });
      setFile(null);
      event.target.reset?.();
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Alert tone="info" className="mb-6">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
          آثار ارسالی تا زمان تأیید مدیران در سایت منتشر نمی‌شوند. فایل پیوست با نشانی عمومی ذخیره می‌شود — هر کسی که نشانی آن را داشته باشد می‌تواند آن را ببیند.
        </span>
      </Alert>

      <form onSubmit={submit} className="space-y-5 rounded-xl2 border border-sand-200 bg-white p-6 sm:p-8" noValidate>
        {state.error && <Alert tone="danger">{state.error}</Alert>}
        {state.success && (
          <Alert tone="success" title="ثبت شد">
            {state.success} وضعیت آن را در <a href="/dashboard" className="underline">داشبورد</a> ببینید.
          </Alert>
        )}

        <Field label="عنوان اثر" htmlFor="work-title" required error={errors.title}>
          <Input id="work-title" value={form.title} onChange={set('title')} invalid={Boolean(errors.title)} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="دسته‌بندی" htmlFor="work-category" required>
            <Select id="work-category" value={form.category} onChange={set('category')}>
              {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="نام نویسنده / پدیدآور" htmlFor="work-author">
            <Input id="work-author" value={form.author} onChange={set('author')} />
          </Field>
        </div>

        <Field label="توضیح اثر" htmlFor="work-description" required error={errors.description}>
          <Textarea
            id="work-description"
            rows={6}
            value={form.description}
            onChange={set('description')}
            invalid={Boolean(errors.description)}
            placeholder="اثر درباره چیست و چه زمینه‌ای دارد؟"
          />
        </Field>

        <Field
          label="فایل پیوست (اختیاری)"
          htmlFor="work-file"
          hint="تصویر JPG/PNG/WEBP/GIF یا PDF، حداکثر ۵ مگابایت."
        >
          <label
            htmlFor="work-file"
            className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-sand-300 bg-sand-50 px-4 py-3 text-sm text-ink/70 hover:border-gold-400"
          >
            <span className="inline-flex items-center gap-2">
              <Paperclip className="size-4" aria-hidden="true" />
              {file ? file.name : 'انتخاب فایل…'}
            </span>
            <span className="text-caption text-ink/45">حداکثر ۵ مگابایت</span>
          </label>
          <input
            id="work-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
            onChange={onFile}
            className="sr-only"
          />
        </Field>

        <Button type="submit" size="lg" loading={state.loading}>ارسال اثر</Button>
      </form>
    </div>
  );
}

export default function SubmitWork() {
  return (
    <>
      <Seo title="ارسال اثر" description="اثر ادبی یا هنری خود را برای بررسی و انتشار در کانون نوین بفرستید." noIndex />
      <PageHero
        eyebrow="مشارکت"
        title="ارسال اثر"
        description="شعر، داستان، یادداشت، عکس یا اثر تجسمی خود را بفرستید؛ پس از بررسی منتشر می‌شود."
        breadcrumb={[{ label: 'ارسال اثر' }]}
        compact
      />
      <section className="container-page py-12">
        <AuthGate title="برای ارسال اثر وارد شوید">
          <WorkForm />
        </AuthGate>
      </section>
    </>
  );
}
