export const CATEGORY_ROUTES = {
  arts: '/arts',
  'media-literacy': '/media-literacy',
  courses: '/courses',
  opportunities: '/opportunities',
  events: '/events',
  participation: '/participation',
};

export const categoryHref = (slug) => CATEGORY_ROUTES[slug] || '/';

export const EVENT_TYPES = ['کارگاه', 'فرهنگی', 'اردو', 'اجتماعی'];
export const JOB_TYPES = ['شغلی', 'کارآموزی', 'داوطلبی', 'مهارت‌آموزی'];
export const COURSE_LEVELS = ['مقدماتی', 'متوسط', 'پیشرفته'];
export const COURSE_MODES = ['حضوری', 'آنلاین', 'ترکیبی'];
