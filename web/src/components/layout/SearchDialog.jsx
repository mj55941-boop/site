import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Modal } from '../ui';

export function SearchDialog({ open, onClose }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setTerm('');
      setResults([]);
      setError('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const query = term.trim();
    if (query.length < 2) {
      setResults([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const timer = window.setTimeout(() => {
      api.get('/api/search', { q: query })
        .then((data) => { setResults(data.results || []); setError(''); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 320);
    return () => window.clearTimeout(timer);
  }, [term, open]);

  return (
    <Modal open={open} onClose={onClose} title="جست‌وجو در کانون نوین">
      <div className="relative">
        <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="نام دوره، رویداد، فرصت یا مقاله…"
          aria-label="عبارت جست‌وجو"
          className="w-full rounded-lg border border-sand-300 bg-white py-3 pr-10 pl-3 text-[15px] focus:border-lapis focus:outline-none focus:ring-2 focus:ring-lapis/20"
        />
      </div>

      <div className="mt-4 min-h-24">
        {loading && (
          <p className="flex items-center gap-2 py-6 text-sm text-ink/60">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> در حال جست‌وجو…
          </p>
        )}
        {error && <p className="py-4 text-sm text-danger">{error}</p>}
        {!loading && !error && term.trim().length >= 2 && results.length === 0 && (
          <p className="py-6 text-sm text-ink/60">نتیجه‌ای برای «{term.trim()}» پیدا نشد.</p>
        )}
        {!loading && results.length > 0 && (
          <ul className="divide-y divide-sand-200">
            {results.map((item) => (
              <li key={`${item.kind}-${item.slug}`}>
                <Link
                  to={item.href}
                  onClick={onClose}
                  className="flex items-start justify-between gap-3 py-3 hover:text-lapis"
                >
                  <span>
                    <span className="block font-semibold">{item.title}</span>
                    <span className="mt-0.5 block text-caption text-ink/55">{item.summary}</span>
                  </span>
                  <span className="shrink-0 rounded-md bg-navy-900/5 px-2 py-0.5 text-caption text-ink/60">
                    {item.kind}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {!loading && term.trim().length < 2 && (
          <p className="py-6 text-sm text-ink/55">حداقل دو نویسه بنویسید تا جست‌وجو آغاز شود.</p>
        )}
      </div>
    </Modal>
  );
}
