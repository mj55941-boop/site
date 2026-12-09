import { useEffect, useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../lib/hooks';
import { useAdmin, selectOptions, toLocalInput } from '../../lib/admin';
import { formatDate, formatDateTime, faDigits } from '../../lib/format';
import {
  Alert, Badge, Button, Field, Input, Modal, Pagination, Select, Spinner, Textarea, cx,
} from '../../components/ui';

const LIMIT = 15;

function displayCell(field, value) {
  if (value === null || value === undefined || value === '') return '—';
  if (field.type === 'checkbox') return value ? 'بله' : 'خیر';
  if (field.type === 'date') return formatDate(value);
  if (field.type === 'datetime') return formatDateTime(value);
  const text = String(value);
  return text.length > 60 ? `${text.slice(0, 60)}…` : text;
}

function blankValues(fields) {
  const values = {};
  fields.forEach((field) => {
    if (field.type === 'checkbox') values[field.name] = false;
    else if (field.optionsSource === 'categories') values[field.name] = '';
    else if (field.type === 'select' && field.options?.length) {
      values[field.name] = typeof field.options[0] === 'string' ? field.options[0] : field.options[0].value;
    } else values[field.name] = '';
  });
  return values;
}

function toFormValues(fields, row) {
  const values = blankValues(fields);
  fields.forEach((field) => {
    const raw = row?.[field.name];
    if (field.type === 'datetime') values[field.name] = toLocalInput(raw);
    else if (field.type === 'checkbox') values[field.name] = Boolean(raw);
    else if (field.type === 'date') values[field.name] = raw ? String(raw).slice(0, 10) : '';
    else values[field.name] = raw === null || raw === undefined ? '' : String(raw);
  });
  return values;
}

/** Generic create/edit/list screen driven by the admin schema. */
export default function AdminResource({ resource, title }) {
  const { schema, categories } = useAdmin();
  const config = schema?.resources?.find((item) => item.key === resource);

  const [query, setQuery] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('');
  const [dir, setDir] = useState('desc');
  const [modal, setModal] = useState(null); // { mode, row }
  const [values, setValues] = useState({});
  const [state, setState] = useState({ loading: false, error: '', success: '' });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { data, loading, error } = useFetch(
    () => api.get(`/api/admin/${resource}`, {
      q: query, page, limit: LIMIT, ...(sort ? { sort, dir } : {}),
    }),
    [resource, query, page, sort, dir, reloadKey],
    { items: [], total: 0 },
  );

  const columns = useMemo(() => {
    if (!config) return [];
    const preferred = config.fields.filter((field) => ['title', 'slug', 'question', 'email', 'name'].includes(field.name));
    const rest = config.fields.filter((field) => !preferred.includes(field) && field.type !== 'textarea');
    const status = config.fields.find((field) => field.name === 'status');
    const list = [...preferred, ...rest].slice(0, 5);
    if (status && !list.includes(status)) list.push(status);
    return list;
  }, [config]);

  useEffect(() => {
    if (modal) setValues(toFormValues(config.fields, modal.row));
    setState({ loading: false, error: '', success: '' });
  }, [modal, config]);

  if (!config) return <Spinner />;

  const reload = () => setReloadKey((key) => key + 1);

  const openCreate = () => setModal({ mode: 'create', row: null });
  const openEdit = (row) => setModal({ mode: 'edit', row });

  const save = async () => {
    setState({ loading: true, error: '', success: '' });
    const payload = { ...values };
    Object.entries(payload).forEach(([key, value]) => {
      const field = config.fields.find((item) => item.name === key);
      if (field?.type === 'datetime' && value) payload[key] = new Date(value).toISOString();
    });
    try {
      if (modal.mode === 'create') await api.post(`/api/admin/${resource}`, payload);
      else await api.patch(`/api/admin/${resource}/${modal.row.id}`, payload);
      setModal(null);
      setState({ loading: false, error: '', success: 'ذخیره شد.' });
      reload();
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  const remove = async () => {
    setState({ loading: true, error: '', success: '' });
    try {
      await api.del(`/api/admin/${resource}/${confirmDelete.id}`);
      setConfirmDelete(null);
      setState({ loading: false, error: '', success: 'حذف شد.' });
      reload();
    } catch (err) {
      setState({ loading: false, error: err.message, success: '' });
    }
  };

  const toggleSort = (name) => {
    if (sort === name) setDir(dir === 'asc' ? 'desc' : 'asc');
    else { setSort(name); setDir('asc'); }
    setPage(1);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-navy-900">{title || config.label}</h1>
          <p className="mt-1 text-caption text-ink/55">
            {faDigits(data?.total || 0)} مورد ثبت شده است.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/admin/export/${resource}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-navy-900/15 px-3 text-[13px] font-semibold text-navy-900 hover:bg-navy-900/5"
          >
            <Download className="size-3.5" aria-hidden="true" /> خروجی CSV
          </a>
          {!config.readonly && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" /> مورد جدید
            </Button>
          )}
        </div>
      </div>

      {state.success && <Alert tone="success" className="mt-4">{state.success}</Alert>}
      {state.error && <Alert tone="danger" className="mt-4">{state.error}</Alert>}

      <form
        onSubmit={(event) => { event.preventDefault(); setQuery(term.trim()); setPage(1); }}
        className="mt-4 flex gap-2"
      >
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="جست‌وجو…"
            className="pr-9"
            aria-label="جست‌وجو در این بخش"
          />
        </div>
        <Button type="submit" variant="outline" size="md">جست‌وجو</Button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl2 border border-sand-200 bg-white">
        <table className="w-full min-w-[640px] text-right text-sm">
          <thead className="bg-sand-100/70 text-caption text-ink/60">
            <tr>
              <th className="px-3 py-2.5 font-semibold">شناسه</th>
              {columns.map((field) => (
                <th key={field.name} className="px-3 py-2.5 font-semibold">
                  <button type="button" onClick={() => toggleSort(field.name)} className="hover:text-navy-900">
                    {field.label}
                    {sort === field.name && <span aria-hidden="true">{dir === 'asc' ? ' ↑' : ' ↓'}</span>}
                  </button>
                </th>
              ))}
              <th className="px-3 py-2.5 font-semibold">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {loading && (
              <tr><td colSpan={columns.length + 2} className="px-3 py-10 text-center text-ink/55">در حال بارگذاری…</td></tr>
            )}
            {!loading && !data?.items?.length && (
              <tr><td colSpan={columns.length + 2} className="px-3 py-10 text-center text-ink/55">موردی ثبت نشده است.</td></tr>
            )}
            {!loading && data?.items?.map((row) => (
              <tr key={row.id} className="hover:bg-sand-50">
                <td className="px-3 py-2.5 text-caption text-ink/45">{faDigits(row.id)}</td>
                {columns.map((field) => (
                  <td key={field.name} className="px-3 py-2.5">
                    {field.name === 'status' ? (
                      <Badge tone={row.status === 'published' ? 'success' : 'muted'}>
                        {row.status === 'published' ? 'منتشرشده' : row.status === 'draft' ? 'پیش‌نویس' : row.status || '—'}
                      </Badge>
                    ) : (
                      <span className="text-ink/80">{displayCell(field, row[field.name])}</span>
                    )}
                  </td>
                ))}
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    {!config.readonly && (
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="inline-flex items-center gap-1 text-caption font-semibold text-lapis hover:underline"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" /> ویرایش
                      </button>
                    )}
                    {!config.readonly && (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(row)}
                        className="inline-flex items-center gap-1 text-caption font-semibold text-danger hover:underline"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" /> حذف
                      </button>
                    )}
                    {config.readonly && row.url && (
                      <a href={row.url} target="_blank" rel="noreferrer noopener" className="text-caption text-lapis hover:underline">مشاهده</a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} limit={LIMIT} total={data?.total || 0} onChange={setPage} />

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === 'create' ? `افزودن ${config.label}` : `ویرایش ${config.label}`}
        size="lg"
        footer={(
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModal(null)}>انصراف</Button>
            <Button onClick={save} loading={state.loading}>
              {state.loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              ذخیره
            </Button>
          </div>
        )}
      >
        {state.error && <Alert tone="danger" className="mb-4">{state.error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          {config.fields.map((field) => {
            const id = `admin-${field.name}`;
            const wide = field.type === 'textarea' || field.type === 'text' && ['title', 'summary'].includes(field.name);
            const common = {
              id,
              value: values[field.name] ?? '',
              onChange: (event) => setValues((prev) => ({
                ...prev,
                [field.name]: field.type === 'checkbox' ? event.target.checked : event.target.value,
              })),
            };
            return (
              <Field
                key={field.name}
                label={field.label}
                htmlFor={id}
                required={field.required}
                hint={field.help}
                className={wide ? 'sm:col-span-2' : ''}
              >
                {field.type === 'textarea' ? (
                  <Textarea {...common} rows={field.name === 'body' || field.name === 'description' ? 8 : 3} />
                ) : field.type === 'select' ? (
                  <Select {...common}>
                    {!field.required && <option value="">—</option>}
                    {selectOptions(field, categories).map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </Select>
                ) : field.type === 'checkbox' ? (
                  <label className="inline-flex items-center gap-2 text-sm text-ink/75">
                    <input
                      type="checkbox"
                      checked={Boolean(values[field.name])}
                      onChange={common.onChange}
                      className="size-4 accent-[#12294E]"
                    />
                    فعال
                  </label>
                ) : (
                  <Input
                    {...common}
                    type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'datetime' ? 'datetime-local' : 'text'}
                  />
                )}
              </Field>
            );
          })}
        </div>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="تأیید حذف"
        size="sm"
        footer={(
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>انصراف</Button>
            <Button variant="danger" onClick={remove} loading={state.loading}>حذف قطعی</Button>
          </div>
        )}
      >
        <p className="text-sm leading-8 text-ink/75">
          آیا از حذف «{confirmDelete?.title || confirmDelete?.question || confirmDelete?.name || `#${confirmDelete?.id}`}» مطمئن هستید؟
          این کار قابل بازگشت نیست.
        </p>
      </Modal>
    </div>
  );
}
