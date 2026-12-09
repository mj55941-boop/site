import { Compass, Home, Search } from 'lucide-react';
import { Seo } from '../components/Seo';
import { Button } from '../components/ui';
import { PersepolisScene } from '../components/art/Art';

export default function NotFound() {
  return (
    <>
      <Seo title="صفحه پیدا نشد" description="نشانی مورد نظر در کانون نوین پیدا نشد." noIndex />
      <section className="relative overflow-hidden bg-navy-950 text-sand-100">
        <PersepolisScene className="absolute inset-0 size-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/80 to-navy-950/50" />
        <div className="container-page relative flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
          <p className="text-[5rem] font-extrabold leading-none text-gold-400/80">۴۰۴</p>
          <h1 className="mt-4 text-display font-extrabold text-sand-50">این صفحه پیدا نشد</h1>
          <p className="mt-4 max-w-lg text-[1.0625rem] leading-8 text-sand-100/75">
            ممکن است نشانی تغییر کرده باشد یا صفحه حذف شده باشد. از مسیرهای زیر ادامه دهید.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/" variant="gold" size="lg"><Home className="size-4" aria-hidden="true" /> صفحه اصلی</Button>
            <Button to="/events" variant="onDark" size="lg">رویدادها</Button>
            <Button to="/courses" variant="onDark" size="lg"><Compass className="size-4" aria-hidden="true" /> دوره‌ها</Button>
          </div>
          <div className="mt-10 w-full max-w-md">
            <Button to="/magazine" variant="ghost" className="text-sand-100 hover:bg-white/10">
              <Search className="size-4" aria-hidden="true" /> یا مجله را ببینید
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
