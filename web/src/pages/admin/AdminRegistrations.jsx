import { useState } from 'react';
import { Search, NotebookPen } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../lib/hooks';
import { formatDateTime, REGISTRATION_STATUS, faDigits } from '../../lib/format';
import {
  Alert, Button, Field, Input, Modal, Pagination, Select, Tabs, Textarea,
} from '../../components/ui';

const LIMIT = 15;

function NotesModal({ row, onClose, onSaved }) {
  const [notes, setNotes] = useState(row?.admin_notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await api.patch(`/api/admin/registrations/${row.id}`, { status: row.status, admin_notes: notes });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="یادداشت مدیریتی"
      size="sm"
      footer={(
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>انصراف</Button>
          <Button onClick={save} loading={saving}>ذخیره</Button>
        </div>
      )}
    >
      {error && <Alert tone="danger" className="mb-3">{error}</Alert>}
      <p className="text-sm leading-7 text-ink/70">
        یادداشت داخلی برای «{row?.user_name}» — این متن به کاربر نمایش داده نمی‌شود.
      </p>
      <Field label="یادداشت" htmlFor="admin-reg-notes" className="mt-4">
        <Textarea
          id="admin-reg-notes"
          rows={4}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </Field>
    </Modal>
  );
}

export default function AdminRegistrations() {
  const [status, setStatus] = useState('');
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [notesRow, setNotesRow] = useState(null);
  const [error, setError] = useState('');

  const { data, loading } = useFetch(
    () => api.get('/api/admin/registrations', { status, q: query, page, limit: LIMIT }),
    [status, query, page, reloadKey],
    { items: [], total: 0 },
  );

  const changeStatus = async (row, next) => {
    setError('');
    try {
      await api.patch(`/api/admin/registrations/${row.id}`, { status: next, admin_notes: row.admin_notes || '' });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-extrabold text-navy-900">ثبت‌نام‌ها</h1>
      <p className="mt-1 text-caption text-ink/55">
        {faDigits(data?.total || 0)} ثبت‌نام. تغییر وضعیت، اعلانی برای کاربر می‌فرستد.
      </p>

      {error && <Alert tone="danger" className="mt-4">{error}</Alert>}

      <Tabs
        className="mt-4"
        items={[
          { value: '', label: 'همه' },
          ...Object.entries(REGISTRATION_STATUS).map(([value, meta]) => ({ value, label: meta.label })),
        ]}
        value={status}
        onChange={(value) => { setStatus(value); setPage(1); }}
      />

      <form
        onSubmit={(event) => { event.preventDefault(); setQuery(term); setPage(1); }}
        className="mt-4 flex gap-2"
      >
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="نام کاربر، رایانامه یا رویداد…"
            className="pr-9"
            aria-label="جست‌وجو در ثبت‌نام‌ها"
          />
        </div>
        <Button type="submit" variant="outline">جست‌وجو</Button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl2 border border-sand-200 bg-white">
        <table className="w-full min-w-[780px] text-right text-sm">
          <thead className="bg-sand-100/70 text-caption text-ink/60">
            <tr>
              <th className="px-3 py-2.5 font-semibold">کاربر</th>
              <th className="px-3 py-2.5 font-semibold">رویداد</th>
              <th className="px-3 py-2.5 font-semibold">تاریخ ثبت</th>
              <th className="px-3 py-2.5 font-semibold">وضعیت</th>
              <th className="px-3 py-2.5 font-semibold">یادداشت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {loading && <tr><td colSpan={5} className="px-3 py-10 text-center text-ink/55">در حال بارگذاری…</td></tr>}
            {!loading && !data?.items?.length && (
              <tr><td colSpan={5} className="px-3 py-10 text-center text-ink/55">ثبت‌نامی پیدا نشد.</td></tr>
            )}
            {!loading && data?.items?.map((row) => (
              <tr key={row.id} className="hover:bg-sand-50">
                <td className="px-3 py-2.5">
                  <p className="font-semibold text-navy-900">{row.user_name}</p>
                  <p className="text-caption text-ink/50" dir="ltr">{row.user_email}</p>
                </td>
                <td className="px-3 py-2.5 text-ink/80">{row.event_title}</td>
                <td className="px-3 py-2.5 text-caption text-ink/55">{formatDateTime(row.created_at)}</td>
                <td className="px-3 py-2.5">
                  <label className="sr-only" htmlFor={`reg-status-${row.id}`}>تغییر وضعیت</label>
                  <Select
                    id={`reg-status-${row.id}`}
                    value={row.status}
                    onChange={(event) => changeStatus(row, event.target.value)}
                    className="h-9 py-0 text-[13px]"
                  >
                    {Object.entries(REGISTRATION_STATUS).map(([value, meta]) => (
                      <option key={value} value={value}>{meta.label}</option>
                    ))}
                  </Select>
                </td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => setNotesRow(row)}
                    className="inline-flex items-center gap-1 text-caption font-semibold text-lapis hover:underline"
                  >
                    <NotebookPen className="size-3.5" aria-hidden="true" />
                    {row.admin_notes ? 'ویرایش' : 'افزودن'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} limit={LIMIT} total={data?.total || 0} onChange={setPage} />

      {notesRow && (
        <NotesModal
          row={notesRow}
          onClose={() => setNotesRow(null)}
          onSaved={() => { setNotesRow(null); setReloadKey((key) => key + 1); }}
        />
      )}
    </div>
  );
}
