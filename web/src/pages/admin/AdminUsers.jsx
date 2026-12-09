import { useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../lib/hooks';
import { useAdmin } from '../../lib/admin';
import { formatDate, roleLabel, faDigits } from '../../lib/format';
import {
  Alert, Badge, Button, Input, Pagination, Select,
} from '../../components/ui';

const LIMIT = 15;

export default function AdminUsers() {
  const { schema } = useAdmin();
  const canManage = Boolean(schema?.canManageUsers);
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const { data, loading } = useFetch(
    () => api.get('/api/admin/users', { q: query, page, limit: LIMIT }),
    [query, page, reloadKey],
    { items: [], total: 0 },
  );

  const changeRole = async (row, role) => {
    setError('');
    setNotice('');
    try {
      await api.patch(`/api/admin/users/${row.id}/role`, { role });
      setNotice(`نقش «${row.name}» به ${roleLabel(role)} تغییر کرد.`);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-extrabold text-navy-900">کاربران و نقش‌ها</h1>
      <p className="mt-1 text-caption text-ink/55">
        {faDigits(data?.total || 0)} کاربر. تغییر نقش فقط توسط مدیر کل امکان‌پذیر است.
      </p>

      {error && <Alert tone="danger" className="mt-4">{error}</Alert>}
      {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}
      {!canManage && (
        <Alert tone="info" className="mt-4">شما فقط می‌توانید فهرست کاربران را ببینید؛ تغییر نقش مخصوص مدیر کل است.</Alert>
      )}

      <form
        onSubmit={(event) => { event.preventDefault(); setQuery(term); setPage(1); }}
        className="mt-4 flex gap-2"
      >
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="نام یا رایانامه…"
            className="pr-9"
            aria-label="جست‌وجوی کاربر"
          />
        </div>
        <Button type="submit" variant="outline">جست‌وجو</Button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl2 border border-sand-200 bg-white">
        <table className="w-full min-w-[680px] text-right text-sm">
          <thead className="bg-sand-100/70 text-caption text-ink/60">
            <tr>
              <th className="px-3 py-2.5 font-semibold">نام</th>
              <th className="px-3 py-2.5 font-semibold">رایانامه</th>
              <th className="px-3 py-2.5 font-semibold">شهر</th>
              <th className="px-3 py-2.5 font-semibold">تاریخ عضویت</th>
              <th className="px-3 py-2.5 font-semibold">نقش</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {loading && <tr><td colSpan={5} className="px-3 py-10 text-center text-ink/55">در حال بارگذاری…</td></tr>}
            {!loading && !data?.items?.length && (
              <tr><td colSpan={5} className="px-3 py-10 text-center text-ink/55">کاربری پیدا نشد.</td></tr>
            )}
            {!loading && data?.items?.map((row) => (
              <tr key={row.id} className="hover:bg-sand-50">
                <td className="px-3 py-2.5 font-semibold text-navy-900">{row.name}</td>
                <td className="px-3 py-2.5 text-ink/75" dir="ltr">{row.email}</td>
                <td className="px-3 py-2.5 text-ink/70">{row.city || '—'}</td>
                <td className="px-3 py-2.5 text-caption text-ink/55">{formatDate(row.created_at)}</td>
                <td className="px-3 py-2.5">
                  {canManage ? (
                    <>
                      <label className="sr-only" htmlFor={`user-role-${row.id}`}>نقش کاربر</label>
                      <Select
                        id={`user-role-${row.id}`}
                        value={row.role}
                        onChange={(event) => changeRole(row, event.target.value)}
                        className="h-9 py-0 text-[13px]"
                      >
                        <option value="member">عضو</option>
                        <option value="editor">سردبیر</option>
                        <option value="admin">مدیر</option>
                      </Select>
                    </>
                  ) : (
                    <Badge tone={row.role === 'admin' ? 'gold' : row.role === 'editor' ? 'info' : 'muted'}>
                      {roleLabel(row.role)}
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} limit={LIMIT} total={data?.total || 0} onChange={setPage} />
    </div>
  );
}
