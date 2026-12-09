import { query, insert } from './db.js';
import { hashPassword } from './auth.js';

const day = 24 * 60 * 60 * 1000;
const at = (days, hour = 17) => {
  const d = new Date(Date.now() + days * day);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};
const dateOnly = (days) => new Date(Date.now() + days * day).toISOString().slice(0, 10);

/**
 * Seeds the Persian demonstration content once.
 * Everything fictional is flagged is_demo = true and labelled in the UI as
 * «محتوای نمونه» so administrators can replace it with verified information.
 */
export async function seed() {
  const { rows } = await query('SELECT count(*)::int AS n FROM users');
  if (rows[0].n > 0) return;

  const adminPass = await hashPassword('NovinAdmin1234');
  const memberPass = await hashPassword('NovinMember1234');

  const admin = await insert('users', {
    email: 'admin@novin.demo',
    password_hash: adminPass,
    name: 'مدیر نمونه',
    role: 'admin',
  });
  const editor = await insert('users', {
    email: 'editor@novin.demo',
    password_hash: adminPass,
    name: 'سردبیر نمونه',
    role: 'editor',
  });
  const member = await insert('users', {
    email: 'member@novin.demo',
    password_hash: memberPass,
    name: 'عضو نمونه',
    role: 'member',
  });
  for (const u of [admin, editor, member]) {
    await insert('profiles', { user_id: u.id, city: 'تهران', bio: '' });
  }

  const categories = [
    ['arts', 'هنر و ادبیات', 'روایت، شعر و تصویر؛ فضایی برای آفرینش هنری و ادبی نسل تازه.', 'book', 1],
    ['media-literacy', 'سواد رسانه‌ای', 'خواندن انتقادی رسانه‌ها، شناخت زبان تصویر و ساختن محتوای آگاهانه.', 'signal', 2],
    ['courses', 'دوره‌ها و کارگاه‌های آموزشی', 'آموزش گام‌به‌گام مهارت‌ها؛ حضوری، آنلاین و ترکیبی.', 'arch', 3],
    ['opportunities', 'فرصت‌های شغلی و مهارت‌آموزی', 'موقعیت‌های راستی‌آزمایی‌شده برای کار، کارآموزی و داوطلبی.', 'briefcase', 4],
    ['events', 'اردوها و رویدادها', 'تجربه‌های مشترک؛ از نشست‌های فرهنگی تا اردوهای آموزشی.', 'mountains', 5],
    ['participation', 'مشارکت و فعالیت‌های اعضا', 'ایده، اثر و همکاری؛ کانون نوین با اعضای خود ساخته می‌شود.', 'hands', 6],
  ];
  const catIds = {};
  for (const [slug, title, description, motif, sort] of categories) {
    const row = await insert('categories', { slug, title, description, motif, sort, type: 'section' });
    catIds[slug] = row.id;
  }

  const courses = [
    {
      slug: 'revayat-shenasi-adabiat',
      title: 'روایت‌شناسی در ادبیات معاصر',
      instructor: 'مدرس نمونه — س. رادمنش',
      level: 'متوسط',
      mode: 'حضوری',
      start_date: dateOnly(24),
      duration: '۸ جلسه، هفته‌ای یک بار',
      capacity: 24,
      price: 1200000,
      summary: 'از ساختار روایت تا صدای راوی؛ خوانش و تمرین نوشتن داستان کوتاه.',
      description:
        'در این دوره ساختار روایت، زاویه دید و ریتم را در نمونه‌های ادبیات معاصر فارسی بررسی می‌کنیم و هر جلسه یک تمرین نوشتن انجام می‌شود. جلسات پایانی به خوانش جمعی و بازخورد گروهی اختصاص دارد.\n\nپیش‌نیاز: علاقه به خواندن داستان. همراه داشتن دفتر تمرین ضروری است.',
    },
    {
      slug: 'kargah-sher-azad',
      title: 'کارگاه شعر آزاد',
      instructor: 'مدرس نمونه — م. کیانی',
      level: 'مقدماتی',
      mode: 'حضوری',
      start_date: dateOnly(31),
      duration: '۶ جلسه',
      capacity: 18,
      price: 850000,
      summary: 'تمرین فشرده نوشتن شعر آزاد با تمرکز بر تصویر، ایجاز و موسیقی درونی.',
      description:
        'کارگاه با تمرین‌های کوتاه آغاز می‌شود و به بازنویسی جدی آثار اعضا می‌رسد. هر جلسه دو شعر از اعضا خوانده و درباره‌ی انتخاب‌های زبانی آن گفت‌وگو می‌شود.',
    },
    {
      slug: 'savad-resanei-nojavanan',
      title: 'سواد رسانه‌ای برای نوجوانان',
      instructor: 'مدرس نمونه — ن. شریفی',
      level: 'مقدماتی',
      mode: 'آنلاین',
      start_date: dateOnly(12),
      duration: '۵ جلسه آنلاین',
      capacity: 60,
      price: 0,
      summary: 'تشخیص خبر جعلی، شناخت تبلیغ پنهان و ساختن محتوای مسئولانه.',
      description:
        'این دوره برای نوجوانان ۱۳ تا ۱۷ سال طراحی شده است. هر جلسه یک موقعیت واقعی از شبکه‌های اجتماعی را بررسی می‌کنیم و در پایان، هر شرکت‌کننده یک راهنمای کوتاه «چطور بررسی کنم؟» می‌سازد.',
    },
    {
      slug: 'akkasi-mostanad-shahri',
      title: 'عکاسی مستند شهری',
      instructor: 'مدرس نمونه — ه. امیری',
      level: 'متوسط',
      mode: 'حضوری',
      start_date: dateOnly(40),
      duration: '۷ جلسه + دو گشت عکاسی',
      capacity: 16,
      price: 1500000,
      summary: 'روایت یک محله با تصویر؛ از انتخاب قاب تا ویرایش مجموعه.',
      description:
        'دوره ترکیبی از جلسات نظری و گشت‌های عکاسی در محله است. در پایان، هر شرکت‌کننده یک مجموعه‌ی کوچک با توضیح تحریریه ارائه می‌دهد.',
    },
    {
      slug: 'nevisandegi-khallagh',
      title: 'نویسندگی خلاق',
      instructor: 'مدرس نمونه — پ. مهربان',
      level: 'مقدماتی',
      mode: 'ترکیبی',
      start_date: dateOnly(19),
      duration: '۱۰ جلسه (۶ آنلاین، ۴ حضوری)',
      capacity: 30,
      price: 1100000,
      summary: 'از تمرین‌های آزادنویسی تا ساختن یک متن کامل و قابل انتشار.',
      description:
        'ساختار دوره بر تمرین روزانه استوار است. جلسات حضوری به کارگاه بازخورد اختصاص دارد و جلسات آنلاین به تحلیل نمونه‌ها.',
    },
    {
      slug: 'mabani-tadvin-video',
      title: 'مبانی تدوین ویدیو',
      instructor: 'مدرس نمونه — ک. نیکزاد',
      level: 'مقدماتی',
      mode: 'آنلاین',
      start_date: dateOnly(9),
      duration: '۶ جلسه آنلاین',
      capacity: 45,
      price: 950000,
      summary: 'ریتم، برش و روایت در ویدیوی کوتاه با نرم‌افزار آزاد.',
      description:
        'دوره با نرم‌افزاری آزاد و قابل نصب روی رایانه شخصی برگزار می‌شود. تمرکز بر ساخت ویدیوی کوتاه مستند و روایی است.',
    },
  ];
  for (const c of courses) await insert('courses', c);

  const events = [
    {
      slug: 'kargah-ghesse-gooyi-tasviri',
      title: 'کارگاه قصه‌گویی تصویری',
      type: 'کارگاه',
      summary: 'ساختن یک قصه کوتاه از تصویر؛ مناسب علاقه‌مندان به کمیک و استوری‌برد.',
      description:
        'در یک روز کارگاهی، از ایده تا استوری‌برد پیش می‌رویم. شرکت‌کنندگان با کاغذ و مداد کار می‌کنند و در پایان روز، قصه‌های کوتاه گروهی خوانده می‌شود.',
      starts_at: at(10, 10),
      ends_at: at(10, 16),
      location: 'سالن کارگاه — طبقه دوم',
      capacity: 20,
      price: 350000,
    },
    {
      slug: 'neshast-resane-va-nasl-taze',
      title: 'نشست «رسانه و نسل تازه»',
      type: 'فرهنگی',
      summary: 'گفت‌وگو درباره‌ی عادت‌های رسانه‌ای نوجوانان و نقش خانواده و مدرسه.',
      description:
        'نشستی با حضور کارشناسان مهمان (نمونه) و مشارکت اعضا. بخش پایانی به پرسش‌های حاضران اختصاص دارد.',
      starts_at: at(18, 18),
      ends_at: at(18, 20),
      location: 'سالن اصلی',
      capacity: 80,
      price: 0,
    },
    {
      slug: 'ordoo-yek-rooz-dar-tarikh',
      title: 'اردوی یک‌روزه: یک روز در دل تاریخ',
      type: 'اردو',
      summary: 'بازدید آموزشی از محوطه تاریخی و کارگاه نوشتن در فضای باز.',
      description:
        'اردوی یک‌روزه با راهنمای آموزشی. برنامه شامل بازدید، کارگاه نوشتن مشاهده‌محور و ناهار گروهی است. جزئیات حمل‌ونقل پس از ثبت‌نام اعلام می‌شود.',
      starts_at: at(26, 7),
      ends_at: at(26, 19),
      location: 'حرکت از دفتر کانون',
      capacity: 35,
      price: 900000,
    },
    {
      slug: 'ordoo-tabiatgardi-va-neveshtan',
      title: 'اردوی طبیعت‌گردی و نوشتن',
      type: 'اردو',
      summary: 'پیاده‌روی سبک و تمرین نوشتن در طبیعت؛ مناسب همه سطوح.',
      description:
        'مسیر کوتاه و آرام، با توقف‌های نوشتن. لطفاً کفش مناسب و دفتر همراه داشته باشید.',
      starts_at: at(45, 8),
      ends_at: at(45, 17),
      location: 'خارج از شهر — نقطه حرکت اعلام می‌شود',
      capacity: 30,
      price: 650000,
    },
    {
      slug: 'shab-sher-novin',
      title: 'شب شعر نوین',
      type: 'فرهنگی',
      summary: 'خوانش شعر اعضا در یک شب؛ با بخش ویژه‌ی شاعران تازه.',
      description:
        'شب شعر ماهانه‌ی کانون. ثبت‌نام برای خوانش آزاد است؛ زمان هر خوانش پنج دقیقه است.',
      starts_at: at(7, 19),
      ends_at: at(7, 21),
      location: 'سالن اصلی',
      capacity: 60,
      price: 0,
    },
    {
      slug: 'doormehi-az-ide-ta-ejra',
      title: 'دورهمی اعضا: از ایده تا اجرا',
      type: 'اجتماعی',
      summary: 'جلسه‌ی ماهانه‌ی اعضا برای بررسی ایده‌های پیشنهادی و تقسیم کار.',
      description:
        'در این جلسه ایده‌های ثبت‌شده در سامانه بررسی می‌شوند و برای هر ایده‌ی پذیرفته‌شده یک تیم کوچک شکل می‌گیرد.',
      starts_at: at(4, 18),
      ends_at: at(4, 20),
      location: 'اتاق جلسات',
      capacity: 25,
      price: 0,
    },
  ];
  for (const e of events) await insert('events', e);

  const jobs = [
    {
      slug: 'karmoozi-tahririyye',
      title: 'کارآموزی تحریریه',
      organization: 'نشریه نمونه الف',
      type: 'کارآموزی',
      location: 'تهران',
      is_remote: false,
      published_at: dateOnly(-4),
      deadline: dateOnly(25),
      summary: 'همراهی در تولید محتوای فرهنگی؛ مناسب دانشجویان رشته‌های ادبیات و رسانه.',
      description:
        'وظایف: کمک به تدوین متن، هماهنگی مصاحبه و ویرایش اولیه. زمان کاری منعطف و حداقل سه روز در هفته.\n\nاین آگهی نمونه است و برای نمایش ساختار اطلاعات منتشر شده؛ لینک درخواست واقعی ندارد.',
      verified: false,
    },
    {
      slug: 'tarrah-grafik-doormooz',
      title: 'طراح گرافیک (دورکاری)',
      organization: 'استودیو نمونه ب',
      type: 'شغلی',
      location: 'دورکاری',
      is_remote: true,
      published_at: dateOnly(-2),
      deadline: dateOnly(30),
      summary: 'طراحی هویت بصری رویدادهای فرهنگی؛ تسلط بر نرم‌افزارهای برداری.',
      description:
        'همکاری پروژه‌ای با امکان تمدید. ارسال نمونه‌کار الزامی است. این آگهی نمونه است.',
      verified: false,
    },
    {
      slug: 'davtalab-kargah-nevisandegi',
      title: 'داوطلب هماهنگی کارگاه نویسندگی',
      organization: 'کانون نوین (نمونه)',
      type: 'داوطلبی',
      location: 'تهران',
      is_remote: false,
      published_at: dateOnly(-7),
      deadline: dateOnly(18),
      summary: 'هماهنگی جلسات، ثبت‌نام و پشتیبانی شرکت‌کنندگان در کارگاه‌ها.',
      description: 'حدود شش ساعت در هفته. آموزش اولیه ارائه می‌شود. این آگهی نمونه است.',
      verified: false,
    },
    {
      slug: 'karmoozi-tadvin',
      title: 'کارآموزی تدوین ویدیو',
      organization: 'واحد رسانه نمونه ج',
      type: 'کارآموزی',
      location: 'دورکاری',
      is_remote: true,
      published_at: dateOnly(-11),
      deadline: dateOnly(12),
      summary: 'تدوین ویدیوهای کوتاه فرهنگی؛ آشنایی با ریتم و زیرنویس.',
      description: 'سه ماه، با امکان جذب. این آگهی نمونه است.',
      verified: false,
    },
    {
      slug: 'moghadamati-barname-nevisi',
      title: 'مهارت‌آموزی: مبانی برنامه‌نویسی وب',
      organization: 'آکادمی نمونه د',
      type: 'مهارت‌آموزی',
      location: 'آنلاین',
      is_remote: true,
      published_at: dateOnly(-1),
      deadline: dateOnly(20),
      summary: 'مسیر یادگیری سه‌ماهه با مربی؛ برای شروع از صفر.',
      description: 'برنامه شامل تمرین هفتگی و بازخورد فردی است. این فرصت نمونه است.',
      verified: false,
    },
    {
      slug: 'hamkar-tolid-mohtava',
      title: 'همکار تولید محتوای شبکه‌های اجتماعی',
      organization: 'مجموعه نمونه ه',
      type: 'شغلی',
      location: 'تهران',
      is_remote: false,
      published_at: dateOnly(-30),
      deadline: dateOnly(-3),
      summary: 'این آگهی به پایان رسیده و در فهرست فعال نمایش داده نمی‌شود.',
      description: 'نمونه‌ای از آگهی منقضی‌شده برای بررسی رفتار سامانه.',
      verified: false,
    },
  ];
  for (const j of jobs) await insert('jobs', j);

  const articles = [
    {
      slug: 'zaban-tasvir-dar-sher',
      title: 'زبان تصویر در شعر امروز',
      category_id: catIds.arts,
      author: 'تحریریه نمونه',
      excerpt: 'چرا تصویر، ستون اصلی شعر معاصر است و چگونه می‌توان آن را تمرین کرد؟',
      body:
        'شعر امروز بیش از هر چیز بر تصویر تکیه می‌کند؛ تصویری که خواننده را از توضیح بی‌نیاز می‌کند. در این یادداشت سه تمرین ساده برای تقویت نگاه تصویری پیشنهاد می‌شود.\n\nتمرین نخست: نوشتن ده سطر بدون صفت. تمرین دوم: توصیف یک شیء بدون نام بردن آن. تمرین سوم: بازنویسی یک خاطره فقط با صداها.\n\nاین متن نمونه است و برای نمایش ساختار مجله منتشر شده است.',
    },
    {
      slug: 'khanesh-entegadi-khabar',
      title: 'چگونه یک خبر را نقادانه بخوانیم؟',
      category_id: catIds['media-literacy'],
      author: 'تحریریه نمونه',
      excerpt: 'پنج پرسش ساده که پیش از بازنشر یک خبر باید از خود بپرسیم.',
      body:
        'پیش از بازنشر هر خبر، منبع، تاریخ، و انگیزه‌ی انتشار را بررسی کنید. تیتر را با متن مقایسه کنید و ببینید آیا عددها با منبع اصلی هم‌خوانی دارند.\n\nپرسش‌های کلیدی: چه کسی این را گفته؟ چه چیزی جا افتاده؟ چه کسی از این روایت سود می‌برد؟\n\nاین متن نمونه است.',
    },
    {
      slug: 'ketab-khani-gorouhi',
      title: 'کتاب‌خوانی گروهی؛ آیین یک تجربه مشترک',
      category_id: catIds.arts,
      author: 'تحریریه نمونه',
      excerpt: 'گزارشی از یک حلقه کتاب‌خوانی که با چند نفر شروع شد و به یک عادت تبدیل شد.',
      body:
        'حلقه‌های کتاب‌خوانی وقتی دوام می‌آورند که هدف کوچک و روشن باشد: یک کتاب در ماه، یک جلسه‌ی دو ساعته، یک پرسش برای هر نفر.\n\nدر این یادداشت، ساختار یک جلسه‌ی ساده پیشنهاد شده است.\n\nاین متن نمونه است.',
    },
    {
      slug: 'hoosh-masnooi-va-tahsil',
      title: 'هوش مصنوعی و آینده‌ی یادگیری',
      category_id: catIds['media-literacy'],
      author: 'تحریریه نمونه',
      excerpt: 'ابزارهای تازه چه چیزی را آسان می‌کنند و چه مهارتی را ضروری‌تر؟',
      body:
        'ابزارهای تولید متن و تصویر، سرعت تولید را بالا می‌برند؛ اما داوری درباره‌ی درستی و تناسب، همچنان انسانی است. مهارت پرسش‌گری مهم‌تر از پیش می‌شود.\n\nپیشنهاد ما: تمرین نوشتن بدون ابزار، در کنار تمرین استفاده‌ی مسئولانه از ابزار.\n\nاین متن نمونه است.',
    },
    {
      slug: 'neveshtan-dar-tabiat',
      title: 'نوشتن در طبیعت؛ چرا بیرون از اتاق بهتر می‌نویسیم؟',
      category_id: catIds.arts,
      author: 'تحریریه نمونه',
      excerpt: 'تجربه‌ی کارگاه نوشتن در فضای باز و آنچه از آن آموختیم.',
      body:
        'تغییر مکان، توجه را از خود به جهان بیرون منتقل می‌کند. در کارگاه‌های بیرونی، متن‌ها کوتاه‌تر اما دقیق‌تر می‌شوند.\n\nاین متن نمونه است.',
    },
    {
      slug: 'rahnama-sakht-mohtava-video',
      title: 'راهنمای کوتاه ساخت ویدیوی فرهنگی',
      category_id: catIds['media-literacy'],
      author: 'تحریریه نمونه',
      excerpt: 'از ایده تا انتشار؛ یک چک‌لیست ساده برای تیم‌های کوچک.',
      body:
        'یک ویدیوی سه‌دقیقه‌ای خوب با یک جمله‌ی روشن شروع می‌شود. پیش از ضبط، جمله را بنویسید و همه‌ی نماها را برای همان جمله انتخاب کنید.\n\nاین متن نمونه است.',
    },
  ];
  for (const a of articles) await insert('articles', a);

  const faqs = [
    ['عضویت در کانون نوین چگونه است؟', 'با ساختن حساب کاربری در همین سایت عضو می‌شوید. برای برخی برنامه‌ها ممکن است تأیید مدیر لازم باشد.'],
    ['آیا دوره‌ها آنلاین هم برگزار می‌شوند؟', 'بله. هر دوره در صفحه‌ی خود شیوه‌ی برگزاری (حضوری، آنلاین یا ترکیبی) را مشخص کرده است.'],
    ['اگر رویدادی پر شود چه می‌شود؟', 'در صورت تکمیل ظرفیت، ثبت‌نام شما در فهرست انتظار قرار می‌گیرد و در صورت آزاد شدن ظرفیت اطلاع داده می‌شود.'],
    ['آیا می‌توانم اثر خودم را منتشر کنم؟', 'بله، از مسیر «ارسال اثر» می‌توانید اثر خود را ثبت کنید. آثار پس از بررسی مدیران منتشر می‌شوند.'],
    ['اطلاعات تماس کانون کجاست؟', 'اطلاعات تماس رسمی پس از تأیید توسط مدیر در بخش تماس و پاورقی سایت نمایش داده می‌شود.'],
  ];
  for (let i = 0; i < faqs.length; i += 1) {
    await insert('faqs', { question: faqs[i][0], answer: faqs[i][1], sort: i + 1 });
  }

  const pages = [
    {
      slug: 'about',
      title: 'درباره کانون نوین',
      body:
        'کانون نوین یک فضای فرهنگی و آموزشی مستقل است که در آن یادگیری، آفرینش هنری و تجربه‌ی مشترک در کنار هم قرار می‌گیرند.\n\nما باور داریم که میراث فرهنگی، وقتی زنده می‌ماند که به زبان نسل تازه روایت شود. به همین دلیل برنامه‌های ما میان تاریخ و آینده حرکت می‌کنند: از کارگاه‌های ادبیات و سواد رسانه‌ای تا اردوهای آموزشی و فرصت‌های مهارت‌آموزی.\n\nاین متن نمونه است و توسط مدیران سایت قابل ویرایش است.',
    },
    {
      slug: 'terms',
      title: 'شرایط و قواعد استفاده',
      body:
        'استفاده از خدمات کانون نوین به معنای پذیرش این قواعد است.\n\n۱. اطلاعات حساب کاربری باید صحیح باشد.\n۲. محتوای ارسالی کاربران نباید ناقض حقوق دیگران باشد.\n۳. کانون نوین می‌تواند محتوای خلاف قواعد را منتشر نکند یا بردارد.\n۴. ثبت‌نام در رویدادها مشروط به تأیید ظرفیت و بررسی مدیران است.\n\nاین متن نمونه است و پیش از انتشار نهایی باید توسط مدیر بازبینی شود.',
    },
    {
      slug: 'privacy',
      title: 'سیاست حفظ حریم خصوصی',
      body:
        'ما تنها اطلاعاتی را جمع می‌کنیم که برای ارائه‌ی خدمات ضروری است: نام، نشانی رایانامه و اطلاعاتی که خودتان در پروفایل یا فرم‌ها وارد می‌کنید.\n\nاطلاعات خصوصی شما برای کاربران دیگر نمایش داده نمی‌شود. درخواست‌های ارسالی شما (ایده، اثر و همکاری) تنها برای مدیران کانون قابل مشاهده است.\n\nاین متن نمونه است و پیش از انتشار نهایی باید توسط مدیر بازبینی شود.',
    },
  ];
  for (const p of pages) await insert('pages', p);

  const settings = {
    site_name: 'کانون نوین',
    site_name_latin: 'Novin Cultural Center',
    tagline: 'از دل تاریخ، به سوی آینده',
    contact_email: '',
    contact_phone: '',
    contact_address: '',
    social_instagram: '',
    social_telegram: '',
    social_linkedin: '',
    social_youtube: '',
    footer_note: 'کانون نوین؛ جایی برای یادگیری، آفرینش و تجربه.',
    intro_enabled: '1',
    demo_notice: 'بخش‌هایی از محتوای این سایت نمونه است و برای نمایش ساختار منتشر شده.',
  };
  for (const [key, value] of Object.entries(settings)) {
    await insert('settings', { key, value });
  }

  // A demo registration so the member dashboard is not empty on first visit.
  const { rows: evRows } = await query("SELECT id FROM events WHERE slug = 'shab-sher-novin'");
  if (evRows[0]) {
    await insert('registrations', { user_id: member.id, event_id: evRows[0].id, status: 'approved' });
  }
  await insert('notifications', {
    user_id: member.id,
    title: 'به کانون نوین خوش آمدید',
    body: 'حساب نمونه شما آماده است. می‌توانید در رویدادها ثبت‌نام کنید و ایده بفرستید.',
    link: '/dashboard',
  });
  await insert('activity_log', {
    user_id: admin.id,
    action: 'seed',
    entity: 'system',
    detail: 'محتوای نمونه اولیه ایجاد شد.',
  });
}
