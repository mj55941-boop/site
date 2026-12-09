import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react';
import { faDigits } from '../../lib/format';

const cx = (...parts) => parts.filter(Boolean).join(' ');

/* ------------------------------------------------------------------ Button */
const VARIANTS = {
  primary: 'bg-navy-900 text-sand-50 hover:bg-navy-800 border border-navy-900',
  gold: 'bg-gold-400 text-navy-950 hover:bg-gold-300 border border-gold-400',
  outline: 'border border-navy-900/25 text-navy-900 hover:border-navy-900/50 hover:bg-navy-900/5',
  ghost: 'text-navy-900 hover:bg-navy-900/5 border border-transparent',
  danger: 'bg-danger text-white hover:bg-danger/90 border border-danger',
  onDark: 'border border-white/30 text-sand-50 hover:bg-white/10',
  goldOutline: 'border border-gold-400/60 text-gold-300 hover:bg-gold-400/10',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5',
  md: 'h-11 px-5 text-[15px] gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

export function Button({
  variant = 'primary', size = 'md', to, href, className, children, loading, disabled, type = 'button', ...rest
}) {
  const classes = cx(
    'inline-flex items-center justify-center rounded-lg font-semibold transition-colors duration-200',
    'disabled:opacity-50 disabled:pointer-events-none',
    VARIANTS[variant], SIZES[size], className,
  );
  if (to) return <Link to={to} className={classes} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={classes} {...rest}>{children}</a>;
  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ Badge */
const TONES = {
  info: 'bg-lapis/10 text-lapis border-lapis/20',
  success: 'bg-success/10 text-success border-success/25',
  warning: 'bg-warning/10 text-warning border-warning/25',
  danger: 'bg-danger/10 text-danger border-danger/25',
  muted: 'bg-navy-900/5 text-ink/60 border-navy-900/10',
  gold: 'bg-gold-400/15 text-gold-600 border-gold-400/40',
  dark: 'bg-navy-900 text-sand-100 border-navy-900',
  onDark: 'bg-white/10 text-sand-100 border-white/20',
};

export function Badge({ tone = 'muted', className, children }) {
  return (
    <span className={cx(
      'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-caption font-medium',
      TONES[tone] || TONES.muted, className,
    )}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ Fields */
const fieldBase =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink/40 '
  + 'transition-colors focus:border-lapis focus:outline-none focus:ring-2 focus:ring-lapis/20 disabled:bg-sand-100';

export function Input({ className, invalid, ...props }) {
  return <input className={cx(fieldBase, invalid && 'border-danger', className)} {...props} />;
}

export function Textarea({ className, invalid, rows = 5, ...props }) {
  return (
    <textarea
      rows={rows}
      className={cx(fieldBase, 'resize-y leading-8', invalid && 'border-danger', className)}
      {...props}
    />
  );
}

export function Select({ className, invalid, children, ...props }) {
  return (
    <select className={cx(fieldBase, 'appearance-none pl-9 bg-no-repeat', invalid && 'border-danger', className)} {...props}>
      {children}
    </select>
  );
}

export function Field({ label, hint, error, required, children, htmlFor, className }) {
  return (
    <div className={cx('space-y-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-navy-900">
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-caption text-ink/55">{hint}</p>}
      {error && <p className="text-caption font-medium text-danger" role="alert">{error}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ Alert */
const ALERT_TONES = {
  info: 'border-lapis/25 bg-lapis/5 text-lapis',
  success: 'border-success/25 bg-success/5 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/25 bg-danger/5 text-danger',
};

export function Alert({ tone = 'info', title, children, className }) {
  return (
    <div className={cx('rounded-lg border px-4 py-3 text-sm', ALERT_TONES[tone], className)} role="status">
      {title && <p className="font-bold">{title}</p>}
      {children && <div className={cx(title && 'mt-1', 'leading-7')}>{children}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- Spinner */
export function Spinner({ label = 'در حال بارگذاری…', className }) {
  return (
    <div className={cx('flex items-center justify-center gap-2 py-14 text-ink/60', className)} role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({ title = 'موردی یافت نشد', description, action, icon: Icon }) {
  return (
    <div className="rounded-xl2 border border-dashed border-navy-900/15 bg-white/60 px-6 py-14 text-center">
      {Icon && <Icon className="mx-auto mb-3 size-8 text-ink/30" aria-hidden="true" />}
      <p className="text-lg font-semibold text-navy-900">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink/60">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------- Pagination */
export function Pagination({ page, limit, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  const list = [];
  for (let i = 1; i <= pages; i += 1) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) list.push(i);
    else if (list[list.length - 1] !== '…') list.push('…');
  }
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="flex size-9 items-center justify-center rounded-lg border border-navy-900/15 text-navy-900 disabled:opacity-40"
        aria-label="صفحه قبل"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
      {list.map((item, index) => (item === '…' ? (
        <span key={`gap-${index}`} className="px-1 text-ink/40">…</span>
      ) : (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          aria-current={item === page ? 'page' : undefined}
          className={cx(
            'min-w-9 rounded-lg border px-2 py-1.5 text-sm font-medium',
            item === page
              ? 'border-navy-900 bg-navy-900 text-sand-50'
              : 'border-navy-900/15 text-navy-900 hover:bg-navy-900/5',
          )}
        >
          {faDigits(item)}
        </button>
      )))}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        className="flex size-9 items-center justify-center rounded-lg border border-navy-900/15 text-navy-900 disabled:opacity-40"
        aria-label="صفحه بعد"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

/* ------------------------------------------------------------------ Modal */
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
      if (event.key === 'Tab' && ref.current) {
        const focusable = ref.current.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      ref.current?.querySelector('input, textarea, button, select')?.focus();
    }, 40);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      window.clearTimeout(timer);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-navy-950/60 backdrop-blur-sm"
        aria-label="بستن"
        onClick={onClose}
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          'relative z-10 w-full rounded-t-xl2 border border-sand-200 bg-sand-50 shadow-lift sm:rounded-xl2',
          widths[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-sand-200 px-5 py-4">
          <h2 id={titleId} className="text-lg font-bold text-navy-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-ink/60 hover:bg-navy-900/5 hover:text-ink"
            aria-label="بستن"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="border-t border-sand-200 px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- Tabs */
export function Tabs({ items, value, onChange, className }) {
  return (
    <div role="tablist" className={cx('flex gap-1 overflow-x-auto no-scrollbar border-b border-sand-200', className)}>
      {items.map((item) => (
        <button
          key={item.value}
          role="tab"
          type="button"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={cx(
            'shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors',
            value === item.value
              ? 'border-gold-400 text-navy-900'
              : 'border-transparent text-ink/60 hover:text-navy-900',
          )}
        >
          {item.label}
          {item.count !== undefined && (
            <span className="mr-1.5 text-caption text-ink/45">({faDigits(item.count)})</span>
          )}
        </button>
      ))}
    </div>
  );
}

export { cx };
