import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useFetch } from '../../lib/hooks';
import { Alert, Button, Field, Input, Select, Spinner, Textarea } from '../../components/ui';

const FIELDS = [
  { key: 'site_name', label: 'نام سایت (فارسی)', type: 'text' },
  { key: 'site_name_latin', label: 'نام لاتین', type: 'text' },
  { key: 'tagline', label: 'شعار کوتاه', type: 'text' },
  { key: 'contact_email', label: 'رایانامه تماس', type: 'text', hint: 'تا زمانی که خالی باشد، در سایت نمایش داده نمی‌شود.' },
  { key: 'contact_phone', label: 'تلفن تماس', type: 'text' },
  { key: 'contact_address', label: 'نشانی', type: 'textarea' },
  { key: 'social_instagram', label: 'اینستاگرام (نشانی کامل)', type: 'text' },
  { key: 'social_telegram', label: 'تلگرام (نشانی کامل)', type: 'text' },
  { key: 'social_linkedin', label: 'لینکدین (نشانی کامل)', type: 'text' },
  { key: 'social_youtube', label: 'یوتیوب (نشانی کامل)', type: 'text' },
  { key: 'footer_note', label: 'متن پاورقی', type: 'textarea' },
  { key: 'demo_notice', label: 'یادداشت محتوای نمونه', type: 'textarea', hint: 'در پاورقی و صفحه فرصت‌ها نمایش داده می‌شود.' },
];

export default function AdminSettings() {
  const { data, loading, error } = useFetch(() => api.get('/api/admin/settings'), [], null);
  const [form, setForm] = useState(null);
  const [state, setState] = useState({ loading: false, error: '', success: '' });

  useEffect(() => {
    if (data) setForm({ ...data });
  }, [data]);

  if (loading || !form) return <Spinner />;
  if (error) return <Alert tone="danger">{error}</Alert>;

  const submit = async (event) => {
    event.preventDefault();
    setState({ loading: true, error: '', success: '' });
    try {
      await api.patch('/api/admin/settings', form);
      setState({ loading: false, error: '', success: 'تنظیمات ذخیره شد.' });
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  return (
    <div>
      <h1 className="text-xl font-extrabold text-navy-900">تنظیمات سایت</h1>
      <p className="mt-1 text-caption text-ink/55">
        این مقادیر در سراسر سایت (پاورقی، صفحه تماس و پیام‌ها) استفاده می‌شوند.
      </p>

      <form onSubmit={submit} className="mt-5 max-w-3xl space-y-5 rounded-xl2 border border-sand-200 bg-white p-6">
        {state.error && <Alert tone="danger">{state.error}</Alert>}
        {state.success && <Alert tone="success">{state.success}</Alert>}

        <div className="grid gap-5 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <Field
              key={field.key}
              label={field.label}
              htmlFor={`setting-${field.key}`}
              hint={field.hint}
              className={field.type === 'textarea' ? 'sm:col-span-2' : ''}
            >
              {field.type === 'textarea' ? (
                <Textarea
                  id={`setting-${field.key}`}
                  rows={3}
                  value={form[field.key] || ''}
                  onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}
                />
              ) : (
                <Input
                  id={`setting-${field.key}`}
                  value={form[field.key] || ''}
                  onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}
                />
              )}
            </Field>
          ))}

          <Field label="نمایش تجربه سینمایی" htmlFor="setting-intro_enabled">
            <Select
              id="setting-intro_enabled"
              value={form.intro_enabled === '0' ? '0' : '1'}
              onChange={(event) => setForm({ ...form, intro_enabled: event.target.value })}
            >
              <option value="1">فعال</option>
              <option value="0">غیرفعال</option>
            </Select>
          </Field>
        </div>

        <Button type="submit" loading={state.loading}>ذخیره تنظیمات</Button>
      </form>
    </div>
  );
}
