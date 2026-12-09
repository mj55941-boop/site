import { NavLink, Outlet, Navigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, CalendarDays, Ticket, Briefcase, Newspaper, Tags,
  Lightbulb, PenLine, Handshake, Users, Image, Mail, AtSign, FileText, HelpCircle,
  Settings, History, ShieldAlert, ExternalLink, LogOut,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { AdminProvider } from '../../lib/admin';
import { Seo } from '../../components/Seo';
import { Button, Spinner, cx } from '../../components/ui';

const GROUPS = [
  {
    title: 'محتوا',
    items: [
      { to: '/admin', label: 'نمای کلی', icon: LayoutDashboard, end: true },
      { to: '/admin/courses', label: 'دوره‌ها', icon: BookOpen },
      { to: '/admin/events', label: 'رویدادها', icon: CalendarDays },
      { to: '/admin/jobs', label: 'فرصت‌ها', icon: Briefcase },
      { to: '/admin/articles', label: 'مقاله‌ها', icon: Newspaper },
      { to: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Tags },
      { to: '/admin/pages', label: 'صفحه‌های ثابت', icon: FileText },
      { to: '/admin/faqs', label: 'پرسش‌های متداول', icon: HelpCircle },
    ],
  },
  {
    title: 'تعامل',
    items: [
      { to: '/admin/registrations', label: 'ثبت‌نام‌ها', icon: Ticket },
      { to: '/admin/ideas', label: 'ایده‌ها', icon: Lightbulb },
      { to: '/admin/works', label: 'آثار ارسالی', icon: PenLine },
      { to: '/admin/applications', label: 'درخواست‌های همکاری', icon: Handshake },
      { to: '/admin/contact_messages', label: 'پیام‌های تماس', icon: Mail },
      { to: '/admin/newsletter_subscribers', label: 'خبرنامه', icon: AtSign },
    ],
  },
  {
    title: 'سامانه',
    items: [
      { to: '/admin/users', label: 'کاربران و نقش‌ها', icon: Users, adminOnly: true },
      { to: '/admin/media_assets', label: 'رسانه‌ها', icon: Image },
      { to: '/admin/settings', label: 'تنظیمات سایت', icon: Settings },
      { to: '/admin/activity', label: 'گزارش فعالیت', icon: History },
    ],
  },
];

export default function AdminLayout() {
  const { user, ready, isStaff, logout } = useAuth();

  if (!ready) return <div className="container-page py-20"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />;

  if (!isStaff) {
    return (
      <div className="container-page py-20">
        <Seo title="دسترسی غیرمجاز" noIndex />
        <div className="mx-auto max-w-lg rounded-xl2 border border-danger/30 bg-danger/5 p-8 text-center">
          <ShieldAlert className="mx-auto size-10 text-danger" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-extrabold text-navy-900">دسترسی به بخش مدیریت مجاز نیست</h1>
          <p className="mt-2 text-sm leading-8 text-ink/70">
            این بخش فقط برای مدیران و سردبیران است. اگر فکر می‌کنید اشتباهی رخ داده، با مدیر سایت تماس بگیرید.
          </p>
          <Button to="/" className="mt-6">بازگشت به سایت</Button>
        </div>
      </div>
    );
  }

  const visibleGroups = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.adminOnly || user.role === 'admin'),
  }));

  return (
    <AdminProvider>
      <Seo title="مدیریت سایت" noIndex />
      <div className="min-h-dvh bg-sand-100/70">
        <div className="mx-auto flex max-w-[1500px]">
          <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-navy-950 lg:flex">
            <div className="border-b border-white/10 px-5 py-4">
              <Link to="/admin" className="text-sm font-extrabold text-sand-50">مدیریت کانون نوین</Link>
              <p className="mt-1 text-caption text-sand-100/50">{user.name}</p>
            </div>
            <nav className="flex-1 space-y-5 px-3 py-4" aria-label="ناوبری مدیریت">
              {visibleGroups.map((group) => (
                <div key={group.title}>
                  <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wide text-sand-100/35">{group.title}</p>
                  <ul className="space-y-0.5">
                    {group.items.map(({ to, label, icon: Icon, end }) => (
                      <li key={to}>
                        <NavLink
                          to={to}
                          end={end}
                          className={({ isActive }) => cx(
                            'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors',
                            isActive ? 'bg-white/10 text-sand-50' : 'text-sand-100/70 hover:bg-white/5 hover:text-sand-50',
                          )}
                        >
                          <Icon className="size-4 shrink-0" aria-hidden="true" />
                          {label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="space-y-2 border-t border-white/10 p-3">
              <Link to="/" className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13.5px] text-sand-100/70 hover:bg-white/5">
                <ExternalLink className="size-4" aria-hidden="true" /> بازگشت به سایت
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13.5px] text-red-300 hover:bg-white/5"
              >
                <LogOut className="size-4" aria-hidden="true" /> خروج
              </button>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <header className="sticky top-0 z-30 border-b border-sand-200 bg-sand-50/95 backdrop-blur">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Link to="/admin" className="text-sm font-extrabold text-navy-900 lg:hidden">مدیریت نوین</Link>
                  <span className="hidden text-caption text-ink/55 sm:block">
                    همه تغییرات در گزارش فعالیت ثبت می‌شود.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden rounded-md bg-navy-900/5 px-2 py-1 text-caption text-ink/65 sm:block">
                    {user.name}
                  </span>
                  <Link to="/" className="text-caption font-semibold text-lapis hover:underline">سایت</Link>
                </div>
              </div>
              <nav className="flex gap-1 overflow-x-auto border-t border-sand-200 px-3 py-2 no-scrollbar lg:hidden" aria-label="ناوبری مدیریت موبایل">
                {visibleGroups.flatMap((group) => group.items).map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) => cx(
                      'shrink-0 rounded-md px-2.5 py-1.5 text-[12.5px] font-medium',
                      isActive ? 'bg-navy-900 text-sand-50' : 'bg-white text-ink/65',
                    )}
                  >
                    {label}
                  </NavLink>
                ))}
              </nav>
            </header>
            <main className="p-4 sm:p-6">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </AdminProvider>
  );
}
