import { api } from '../../lib/api';
import { useFetch } from '../../lib/hooks';
import { formatDateTime } from '../../lib/format';
import { Alert, EmptyState, Spinner } from '../../components/ui';

export default function AdminActivity() {
  const { data, loading, error } = useFetch(() => api.get('/api/admin/activity'), [], []);

  return (
    <div>
      <h1 className="text-xl font-extrabold text-navy-900">گزارش فعالیت</h1>
      <p className="mt-1 text-caption text-ink/55">آخرین تغییرات مدیریتی ثبت‌شده در سامانه.</p>

      {loading && <Spinner />}
      {error && <Alert tone="danger" className="mt-4">{error}</Alert>}
      {!loading && !error && !data?.length && <EmptyState title="فعالیتی ثبت نشده است" className="mt-6" />}

      {!loading && data?.length > 0 && (
        <div className="mt-5 overflow-x-auto rounded-xl2 border border-sand-200 bg-white">
          <table className="w-full min-w-[640px] text-right text-sm">
            <thead className="bg-sand-100/70 text-caption text-ink/60">
              <tr>
                <th className="px-3 py-2.5 font-semibold">زمان</th>
                <th className="px-3 py-2.5 font-semibold">کاربر</th>
                <th className="px-3 py-2.5 font-semibold">عملیات</th>
                <th className="px-3 py-2.5 font-semibold">بخش</th>
                <th className="px-3 py-2.5 font-semibold">جزئیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {data.map((row) => (
                <tr key={row.id} className="hover:bg-sand-50">
                  <td className="px-3 py-2.5 text-caption text-ink/55">{formatDateTime(row.created_at)}</td>
                  <td className="px-3 py-2.5 text-ink/80">{row.user_name || 'سامانه'}</td>
                  <td className="px-3 py-2.5 font-medium text-navy-900" dir="ltr">{row.action}</td>
                  <td className="px-3 py-2.5 text-ink/70">{row.entity || '—'}</td>
                  <td className="px-3 py-2.5 text-caption text-ink/60">{row.detail || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
