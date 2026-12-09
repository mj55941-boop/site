import { EventListPage } from '../components/EventList';

export default function Events({ defaultView = 'list' }) {
  return (
    <EventListPage
      eyebrow="رویدادها"
      title="رویدادهای کانون نوین"
      description="نشست‌های فرهنگی، کارگاه‌ها، اردوها و دورهمی‌های اعضا؛ ثبت‌نام آنلاین و ظرفیت محدود."
      breadcrumbLabel="رویدادها"
      defaultView={defaultView}
    />
  );
}
