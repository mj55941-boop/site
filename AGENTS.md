# کانون نوین — repository notes for agents

Persian (fa), RTL-first cultural platform: cinematic Persepolis introduction, editorial
magazine, courses, events with capacity, opportunities, member participation and a
Persian admin dashboard.

## Layout

- `web/` — React 18 + Vite 6 + Tailwind 3, Vazirmatn variable font, RTL by default.
  Dev server on **:3000**; `/api` and `/uploads` are proxied to the API (single origin,
  so the session cookie stays first-party).
- `server/` — Express + PostgreSQL (`pg`), JWT session in an httpOnly cookie.
  `src/schema.sql` is applied idempotently on boot; `src/seed.js` seeds Persian demo
  content **only when the `users` table is empty**.
- `db` — `postgres:16-alpine` with the named volume `novin_db_data`.

The admin API lives under `/api/admin/*` and is guarded by `requireRole('admin','editor')`.
Client-side route guards are only a convenience; the server enforces everything.

## Running

```bash
docker compose -f docker-compose.base44.yml up -d --build
curl -s localhost:3000/api/health
```

## Non-obvious notes

- `node --watch` does **not** see edits through the sandbox bind mount. After changing
  anything in `server/`, run `docker compose -f docker-compose.base44.yml restart api`.
  The Vite client picks up `web/` edits normally.
- Never delete `novin_db_data` to refresh dependencies; use the `novin_web_modules` /
  `novin_api_modules` volumes for that.
- Seeded demo content is flagged `is_demo` and labelled «محتوای نمونه». Seeded contact
  details are intentionally empty — set them in `/admin/settings`.
- Creative-work uploads land in the `novin_uploads` volume and are served from `/uploads`
  (public URLs, images/PDF only, 5 MB max).
- No external service is required to boot. `JWT_SECRET` falls back to a local development
  value in compose; set a real one before deploying.

## WordPress handover (`wordpress/`)

- `wordpress/novin-theme/novin` — قالب وردپرس؛ `wordpress/novin-members` — افزونهٔ حساب اعضا و
  ثبت‌نام دوره؛ `wordpress/novin-intro` — افزونهٔ اختیاری شورت‌کد `[novin_intro]`.
- بسته‌های قابل نصب در `web/public/downloads/` هستند و با «صفحهٔ `/wordpress`» به کاربر داده
  می‌شوند. پس از هر تغییر در `wordpress/` آن‌ها را دوباره بسازید؛ ریشهٔ پوشه در zip مهم است
  (`novin/`، `novin-members/`، `novin-intro/`) وگرنه وردپرس بسته را نمی‌شناسد.
- `novin-demo-content.xml` یک خروجی WXR 1.2 از دادهٔ همین دموست. تاریخ انتشار آیتم‌ها به «اکنون»
  محدود شده، چون وردپرس نوشتهٔ دارای تاریخ آینده را «زمان‌بندی‌شده» می‌کند و در سایت نشان
  نمی‌دهد؛ تاریخ واقعی هر دوره/رویداد در فیلدهای `novin_*` می‌ماند.
- صفحه‌های `/contact/`، `/participation/`، `/submit-idea/` و `/submit-work/` در همان فایل
  ساخته می‌شوند تا پیوندهای منو و صفحهٔ نخست قالب به ۴۰۴ نخورند.

## Sandbox preview overrides

- `BASE44_PREVIEW_MODE=1` makes `web/vite.config.js` add the sandbox host wildcard to
  `allowedHosts` and enables file-watch polling. With the flag unset, Vite keeps its
  normal defaults.
- `API_PROXY_TARGET` points the Vite dev proxy at the API service.

## Demo accounts (illustrative content — replace before launch)

| نقش | رایانامه | گذرواژه |
| --- | --- | --- |
| مدیر | `admin@novin.demo` | `NovinAdmin1234` |
| سردبیر | `editor@novin.demo` | `NovinAdmin1234` |
| عضو | `member@novin.demo` | `NovinMember1234` |

Seeded contact details are empty by design — an administrator fills them in
«مدیریت › تنظیمات سایت», and the site hides them until then.
