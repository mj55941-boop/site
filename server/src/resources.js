/**
 * Declarative resource definitions.
 * The admin API and the admin UI are both driven by this list, so a new
 * manageable content type only needs one entry here.
 */
export const STATUS_OPTIONS = [
  { value: 'published', label: 'منتشرشده' },
  { value: 'draft', label: 'پیش‌نویس' },
];

export const RESOURCES = {
  courses: {
    table: 'courses',
    label: 'دوره‌ها',
    order: 'created_at DESC',
    searchable: ['title', 'instructor'],
    fields: [
      { name: 'title', label: 'عنوان', type: 'text', required: true },
      { name: 'slug', label: 'نشانی (slug)', type: 'text', help: 'خالی بگذارید تا خودکار ساخته شود.' },
      { name: 'instructor', label: 'مدرس', type: 'text', required: true },
      { name: 'level', label: 'سطح', type: 'select', options: ['مقدماتی', 'متوسط', 'پیشرفته'] },
      { name: 'mode', label: 'شیوه برگزاری', type: 'select', options: ['حضوری', 'آنلاین', 'ترکیبی'] },
      { name: 'start_date', label: 'تاریخ شروع', type: 'date' },
      { name: 'duration', label: 'مدت', type: 'text' },
      { name: 'capacity', label: 'ظرفیت', type: 'number' },
      { name: 'price', label: 'شهریه (تومان)', type: 'number' },
      { name: 'summary', label: 'خلاصه', type: 'textarea' },
      { name: 'description', label: 'توضیحات', type: 'textarea' },
      { name: 'image_url', label: 'نشانی تصویر', type: 'text' },
      { name: 'status', label: 'وضعیت', type: 'select', options: STATUS_OPTIONS },
      { name: 'is_demo', label: 'محتوای نمونه', type: 'checkbox' },
    ],
  },
  events: {
    table: 'events',
    label: 'رویدادها',
    order: 'starts_at DESC',
    searchable: ['title', 'location'],
    fields: [
      { name: 'title', label: 'عنوان', type: 'text', required: true },
      { name: 'slug', label: 'نشانی (slug)', type: 'text' },
      {
        name: 'type', label: 'نوع', type: 'select', options: ['کارگاه', 'فرهنگی', 'اردو', 'اجتماعی'],
      },
      { name: 'summary', label: 'خلاصه', type: 'textarea' },
      { name: 'description', label: 'توضیحات', type: 'textarea' },
      { name: 'starts_at', label: 'شروع', type: 'datetime', required: true },
      { name: 'ends_at', label: 'پایان', type: 'datetime' },
      { name: 'location', label: 'مکان', type: 'text' },
      { name: 'capacity', label: 'ظرفیت', type: 'number' },
      { name: 'price', label: 'هزینه (تومان)', type: 'number' },
      { name: 'image_url', label: 'نشانی تصویر', type: 'text' },
      { name: 'status', label: 'وضعیت', type: 'select', options: STATUS_OPTIONS },
      { name: 'is_demo', label: 'محتوای نمونه', type: 'checkbox' },
    ],
  },
  jobs: {
    table: 'jobs',
    label: 'فرصت‌ها',
    order: 'created_at DESC',
    searchable: ['title', 'organization'],
    fields: [
      { name: 'title', label: 'عنوان', type: 'text', required: true },
      { name: 'slug', label: 'نشانی (slug)', type: 'text' },
      { name: 'organization', label: 'سازمان', type: 'text', required: true },
      {
        name: 'type', label: 'نوع', type: 'select', options: ['شغلی', 'کارآموزی', 'داوطلبی', 'مهارت‌آموزی'],
      },
      { name: 'location', label: 'مکان', type: 'text' },
      { name: 'is_remote', label: 'دورکاری', type: 'checkbox' },
      { name: 'published_at', label: 'تاریخ انتشار', type: 'date' },
      { name: 'deadline', label: 'مهلت درخواست', type: 'date' },
      { name: 'summary', label: 'خلاصه', type: 'textarea' },
      { name: 'description', label: 'توضیحات', type: 'textarea' },
      { name: 'apply_url', label: 'نشانی درخواست', type: 'text' },
      { name: 'verified', label: 'راستی‌آزمایی‌شده', type: 'checkbox' },
      { name: 'status', label: 'وضعیت', type: 'select', options: STATUS_OPTIONS },
      { name: 'is_demo', label: 'محتوای نمونه', type: 'checkbox' },
    ],
  },
  articles: {
    table: 'articles',
    label: 'مقاله‌ها',
    order: 'published_at DESC',
    searchable: ['title', 'author'],
    fields: [
      { name: 'title', label: 'عنوان', type: 'text', required: true },
      { name: 'slug', label: 'نشانی (slug)', type: 'text' },
      { name: 'excerpt', label: 'چکیده', type: 'textarea' },
      { name: 'body', label: 'متن', type: 'textarea' },
      {
        name: 'category_id', label: 'دسته', type: 'select', optionsSource: 'categories',
      },
      { name: 'author', label: 'نویسنده', type: 'text' },
      { name: 'cover_url', label: 'نشانی تصویر', type: 'text' },
      { name: 'published_at', label: 'تاریخ انتشار', type: 'datetime' },
      { name: 'status', label: 'وضعیت', type: 'select', options: STATUS_OPTIONS },
      { name: 'is_demo', label: 'محتوای نمونه', type: 'checkbox' },
    ],
  },
  categories: {
    table: 'categories',
    label: 'دسته‌بندی‌ها',
    order: 'sort ASC',
    searchable: ['title', 'slug'],
    fields: [
      { name: 'title', label: 'عنوان', type: 'text', required: true },
      { name: 'slug', label: 'نشانی (slug)', type: 'text', required: true },
      { name: 'description', label: 'توضیح', type: 'textarea' },
      {
        name: 'motif', label: 'نقش', type: 'select', options: ['book', 'signal', 'arch', 'briefcase', 'mountains', 'hands', 'columns'],
      },
      { name: 'sort', label: 'ترتیب', type: 'number' },
    ],
  },
  pages: {
    table: 'pages',
    label: 'صفحه‌های ثابت',
    order: 'id ASC',
    searchable: ['title', 'slug'],
    fields: [
      { name: 'title', label: 'عنوان', type: 'text', required: true },
      { name: 'slug', label: 'نشانی (slug)', type: 'text', required: true },
      { name: 'body', label: 'متن', type: 'textarea' },
    ],
  },
  faqs: {
    table: 'faqs',
    label: 'پرسش‌های متداول',
    order: 'sort ASC',
    searchable: ['question'],
    fields: [
      { name: 'question', label: 'پرسش', type: 'text', required: true },
      { name: 'answer', label: 'پاسخ', type: 'textarea', required: true },
      { name: 'sort', label: 'ترتیب', type: 'number' },
    ],
  },
  media_assets: {
    table: 'media_assets',
    label: 'رسانه‌ها',
    order: 'created_at DESC',
    searchable: ['title'],
    readonly: true,
    fields: [
      { name: 'title', label: 'عنوان', type: 'text' },
      { name: 'url', label: 'نشانی', type: 'text' },
      { name: 'kind', label: 'نوع', type: 'text' },
    ],
  },
  newsletter_subscribers: {
    table: 'newsletter_subscribers',
    label: 'خبرنامه',
    order: 'created_at DESC',
    searchable: ['email'],
    readonly: true,
    fields: [
      { name: 'email', label: 'رایانامه', type: 'text' },
      { name: 'created_at', label: 'تاریخ عضویت', type: 'datetime' },
    ],
  },
  contact_messages: {
    table: 'contact_messages',
    label: 'پیام‌های تماس',
    order: 'created_at DESC',
    searchable: ['name', 'email', 'message'],
    fields: [
      { name: 'name', label: 'نام', type: 'text' },
      { name: 'email', label: 'رایانامه', type: 'text' },
      { name: 'message', label: 'پیام', type: 'textarea' },
      { name: 'handled', label: 'بررسی‌شده', type: 'checkbox' },
    ],
  },
};

export const WRITE_FIELDS = (resource) => RESOURCES[resource]?.fields.map((f) => f.name) ?? [];
