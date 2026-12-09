import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown, Menu, X, Search, User, LayoutDashboard, LogOut, ShieldCheck, Sparkles,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useSite } from '../../lib/site';
import { Button, cx } from '../ui';
import { Logo } from '../art/Art';
import { SearchDialog } from './SearchDialog';

const NAV = [
  { label: 'خانه', to: '/' },
  { label: 'درباره نوین', to: '/about' },
  {
    label: 'حوزه‌ها',
    children: [
      { label: 'هنر و ادبیات', to: '/arts', hint: 'روایت، شعر و تصویر' },
      { label: 'سواد رسانه‌ای', to: '/media-literacy', hint: 'خواندن انتقادی رسانه' },
      { label: 'مشارکت اعضا', to: '/participation', hint: 'ایده، اثر و همکاری' },
    ],
  },
  {
    label: 'آموزش',
    children: [
      { label: 'همه دوره‌ها', to: '/courses', hint: 'حضوری، آنلاین و ترکیبی' },
      { label: 'کارگاه‌ها', to: '/workshops', hint: 'کارگاه‌های کوتاه و تخصصی' },
    ],
  },
  {
    label: 'رویدادها',
    children: [
      { label: 'همه رویدادها', to: '/events', hint: 'نشست‌ها و برنامه‌ها' },
      { label: 'تقویم رویدادها', to: '/events/calendar', hint: 'نمای ماهانه' },
      { label: 'اردوها', to: '/trips', hint: 'تجربه‌های بیرون از کلاس' },
    ],
  },
  { label: 'فرصت‌ها', to: '/opportunities' },
  { label: 'مجله', to: '/magazine' },
];

function NavDropdown({ item }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1 rounded-md px-2.5 py-2 text-[15px] font-medium text-navy-900/85 transition-colors hover:text-navy-900"
      >
        {item.label}
        <ChevronDown className={cx('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 w-64 rounded-xl border border-sand-200 bg-white p-1.5 shadow-lift">
          {item.children.map((child) => (
            <Link
              key={child.to}
              to={child.to}
              className="block rounded-lg px-3 py-2 hover:bg-sand-100"
            >
              <span className="block text-sm font-semibold text-navy-900">{child.label}</span>
              {child.hint && <span className="mt-0.5 block text-caption text-ink/55">{child.hint}</span>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function AccountMenu() {
  const { user, logout, isStaff } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  if (!user) {
    return (
      <Link
        to="/login"
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[15px] font-medium text-navy-900/85 hover:text-navy-900"
      >
        <User className="size-4.5" aria-hidden="true" />
        ورود
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center gap-2 rounded-lg border border-navy-900/10 py-1.5 pr-1.5 pl-3 text-sm font-semibold text-navy-900 hover:bg-navy-900/5"
      >
        <span className="flex size-7 items-center justify-center rounded-md bg-navy-900 text-caption font-bold text-sand-100">
          {user.name?.slice(0, 1) || 'ن'}
        </span>
        <span className="max-w-24 truncate">{user.name}</span>
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-sand-200 bg-white p-1.5 shadow-lift">
          <Link to="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-sand-100">
            <LayoutDashboard className="size-4" aria-hidden="true" /> داشبورد من
          </Link>
          {isStaff && (
            <Link to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-sand-100">
              <ShieldCheck className="size-4" aria-hidden="true" /> مدیریت سایت
            </Link>
          )}
          <button
            type="button"
            onClick={() => { setOpen(false); logout(); }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger/5"
          >
            <LogOut className="size-4" aria-hidden="true" /> خروج از حساب
          </button>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { settings } = useSite();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <header
      className={cx(
        'sticky top-0 z-50 border-b transition-colors',
        scrolled ? 'border-sand-200 bg-sand-50/95 backdrop-blur-md' : 'border-transparent bg-sand-50',
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-3 lg:h-[74px]">
        <Link to="/" className="flex items-center gap-2.5" aria-label={`${settings?.site_name || 'کانون نوین'} — صفحه اصلی`}>
          <Logo className="size-10" />
          <span className="leading-tight">
            <span className="block text-base font-extrabold text-navy-900">{settings?.site_name || 'کانون نوین'}</span>
            <span className="hidden text-[11px] tracking-wide text-ink/50 sm:block">Novin Cultural Center</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="ناوبری اصلی">
          {NAV.map((item) => (item.children ? (
            <NavDropdown key={item.label} item={item} />
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => cx(
                'rounded-md px-2.5 py-2 text-[15px] font-medium transition-colors',
                isActive ? 'text-navy-900' : 'text-navy-900/75 hover:text-navy-900',
              )}
            >
              {item.label}
            </NavLink>
          )))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-navy-900/80 hover:bg-navy-900/5"
            aria-label="جست‌وجو"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
          <div className="hidden md:block"><AccountMenu /></div>
          {!user && (
            <Button to="/membership" size="sm" className="hidden sm:inline-flex">
              عضویت در کانون
            </Button>
          )}
          {user && (
            <Button to="/dashboard" size="sm" variant="outline" className="hidden sm:inline-flex">
              داشبورد
            </Button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-navy-900 hover:bg-navy-900/5 xl:hidden"
            aria-label="باز کردن منو"
            aria-expanded={mobileOpen}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] xl:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy-950/50"
            aria-label="بستن منو"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-sand-50 shadow-lift">
            <div className="flex items-center justify-between border-b border-sand-200 px-4 py-3.5">
              <span className="font-bold text-navy-900">منوی اصلی</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1.5 text-ink/60 hover:bg-navy-900/5"
                aria-label="بستن منو"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-3" aria-label="ناوبری موبایل">
              {NAV.map((item) => (item.children ? (
                <div key={item.label} className="mb-1">
                  <p className="px-2 py-2 text-caption font-bold uppercase tracking-wide text-ink/45">{item.label}</p>
                  {item.children.map((child) => (
                    <Link
                      key={child.to}
                      to={child.to}
                      className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-navy-900 hover:bg-white"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block rounded-lg px-3 py-2.5 text-[15px] font-semibold text-navy-900 hover:bg-white"
                >
                  {item.label}
                </Link>
              )))}
              <Link
                to="/intro"
                className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2.5 text-[15px] font-medium text-gold-600 hover:bg-white"
              >
                <Sparkles className="size-4" aria-hidden="true" /> تجربه سینمایی پرسپولیس
              </Link>
            </nav>
            <div className="space-y-2 border-t border-sand-200 p-4">
              {user ? (
                <>
                  <Button to="/dashboard" className="w-full">داشبورد من</Button>
                  <Button to="/admin" variant="outline" className="w-full">مدیریت سایت</Button>
                </>
              ) : (
                <>
                  <Button to="/membership" className="w-full">عضویت در کانون</Button>
                  <Button to="/login" variant="outline" className="w-full">ورود به حساب</Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
