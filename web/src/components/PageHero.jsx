import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { PersepolisScene, WingedDivider } from './art/Art';
import { cx } from './ui';

/** Dark editorial page header used by every inner page. */
export function PageHero({
  eyebrow, title, description, breadcrumb, children, className, compact,
}) {
  return (
    <section className={cx('relative overflow-hidden bg-navy-950 text-sand-100', className)}>
      <PersepolisScene className="absolute inset-0 size-full opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/85 via-navy-950/70 to-navy-950" />
      <div className={cx('container-page relative', compact ? 'py-10' : 'py-14 sm:py-20')}>
        {breadcrumb && (
          <nav aria-label="مسیر صفحه" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1.5 text-caption text-sand-100/60">
              <li><Link to="/" className="hover:text-gold-300">خانه</Link></li>
              {breadcrumb.map((item) => (
                <li key={item.label} className="flex items-center gap-1.5">
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                  {item.to
                    ? <Link to={item.to} className="hover:text-gold-300">{item.label}</Link>
                    : <span className="text-sand-100/85">{item.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && (
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-caption font-semibold text-gold-300">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-4xl text-balance text-display font-extrabold text-sand-50">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-[1.0625rem] leading-8 text-sand-100/75">{description}</p>}
        {children && <div className="mt-7">{children}</div>}
        <WingedDivider className="mt-8 h-5 w-56 text-gold-400/60" />
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow, title, description, action, align = 'start', className,
}) {
  return (
    <div className={cx(
      'mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
      align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
      className,
    )}>
      <div className={cx('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-heading font-extrabold text-navy-900">{title}</h2>
        {description && <p className="mt-2 text-[15px] leading-8 text-ink/65">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
