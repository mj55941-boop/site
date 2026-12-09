import { useState } from 'react';
import { Check, X, ExternalLink, NotebookPen } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../lib/hooks';
import { formatDate, REVIEW_STATUS, faDigits } from '../../lib/format';
import {
  Alert, Badge, Button, EmptyState, Field, Modal, Pagination, Spinner, Tabs, Textarea,
} from '../../components/ui';

const COPY = {
  ideas: { title: 'ایده‌های اعضا', empty: 'ایده‌ای با این وضعیت وجود ندارد.' },
  works: { title: 'آثار ارسالی', empty: 'اثری با این وضعیت وجود ندارد.' },
  applications: { title: 'درخواست‌های همکاری', empty: 'درخواستی با این وضعیت وجود ندارد.' },
};

const LIMIT = 10;

export default function AdminSubmissions({ queue }) {
  const copy = COPY[queue];
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState('');
  const [review, setReview] = useState(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const { data, loading } = useFetch(
    () => api.get(`/api/admin/${queue}`, { status, page, limit: LIMIT }),
    [queue, status, page, reloadKey],
    { items: [], total: 0 },
  );

  const decide = async (row, nextStatus, noteText) => {
    setSaving(true);
    setError('');
    try {
      await api.patch(`/api/admin/${queue}/${row.id}`, {
        status: nextStatus,
        admin_notes: noteText ?? row.admin_notes ?? '',
      });
      setReview(null);
      setNotes('');
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-extrabold text-navy-900">{copy.title}</h1>
      <p className="mt-1 text-caption text-ink/55">
        {faDigits(data?.total || 0)} مورد. تأیید یا رد هر مورد، اعلانی برای کاربر می‌فرستد.
      </p>

      {error && <Alert tone="danger" className="mt-4">{error}</Alert>}

      <Tabs
        className="mt-4"
        items={[
          { value: '', label: 'همه' },
          ...Object.entries(REVIEW_STATUS).map(([value, meta]) => ({ value, label: meta.label })),
        ]}
        value={status}
        onChange={(value) => { setStatus(value); setPage(1); }}
      />

      <div className="mt-5">
        {loading && <Spinner />}
        {!loading && !data?.items?.length && <EmptyState title="موردی نیست" description={copy.empty} />}

        <ul className="space-y-3">
          {data?.items?.map((row) => (
            <li key={row.id} className="rounded-xl2 border border-sand-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-navy-900">{row.title || row.role_type}</p>
                  <p className="mt-1 text-caption text-ink/55">
                    {row.user_name} · <span dir="ltr">{row.user_email}</span> · {formatDate(row.created_at)}
                  </p>
                </div>
                <Badge tone={REVIEW_STATUS[row.status]?.tone || 'muted'}>
                  {REVIEW_STATUS[row.status]?.label || row.status}
                </Badge>
              </div>

              {row.course_title && <p className="mt-2 text-sm text-ink/75">دوره: {row.course_title}</p>}
              {row.category && <p className="mt-2 text-caption text-ink/55">دسته: {row.category}</p>}
              {row.description && (
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink/75">{row.description}</p>
              )}
              {row.message && (
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink/75">{row.message}</p>
              )}
              {row.audience && <p className="mt-1 text-caption text-ink/60">مخاطب: {row.audience}</p>}
              {row.objectives && <p className="mt-1 text-caption text-ink/60">اهداف: {row.objectives}</p>}
              {row.contact && <p className="mt-1 text-caption text-ink/60" dir="ltr">تماس: {row.contact}</p>}
              {row.availability && <p className="mt-1 text-caption text-ink/60">زمان در دسترس: {row.availability}</p>}
              {row.author && <p className="mt-1 text-caption text-ink/60">پدیدآور: {row.author}</p>}
              {row.admin_notes && (
                <p className="mt-2 rounded bg-sand-100 px-2 py-1 text-caption text-ink/70">یادداشت: {row.admin_notes}</p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={() => decide(row, 'approved', row.admin_notes)}>
                  <Check className="size-4" aria-hidden="true" /> تأیید
                </Button>
                <Button size="sm" variant="outline" onClick={() => decide(row, 'rejected', row.admin_notes)}>
                  <X className="size-4" aria-hidden="true" /> رد
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => { setReview(row); setNotes(row.admin_notes || ''); }}
                >
                  <NotebookPen className="size-4" aria-hidden="true" /> یادداشت
                </Button>
                {row.file_url && (
                  <a
                    href={row.file_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-caption text-lapis hover:underline"
                  >
                    <ExternalLink className="size-3.5" aria-hidden="true" /> فایل پیوست
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Pagination page={page} limit={LIMIT} total={data?.total || 0} onChange={setPage} />

      {review && (
        <Modal
          open
          onClose={() => setReview(null)}
          title="یادداشت بررسی"
          size="sm"
          footer={(
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={() => setReview(null)}>انصراف</Button>
              <Button loading={saving} onClick={() => decide(review, review.status, notes)}>ذخیره یادداشت</Button>
            </div>
          )}
        >
          <p className="text-sm leading-7 text-ink/70">
            یادداشت برای «{review?.title || review?.role_type}» — این متن به کاربر نمایش داده می‌شود.
          </p>
          <Field label="یادداشت" htmlFor="review-notes" className="mt-3">
            <Textarea id="review-notes" rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} />
          </Field>
        </Modal>
      )}
    </div>
  );
}
