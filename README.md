# کانون نوین — Novin Cultural Center

A Persian-first (RTL) cultural and educational platform: cinematic 3D introduction,
courses and workshops, events and trips, verified-opportunity listings, an editorial
magazine, member participation, and a full Persian administration dashboard.

## Stack

- **web/** — React 18, Vite, Tailwind CSS, Three.js (intro), Vazirmatn typeface
- **server/** — Express, PostgreSQL, cookie-based sessions (JWT), multer uploads
- **db** — PostgreSQL 16

## Start

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

- Site: http://localhost:3000
- API health: http://localhost:3000/api/health

## Demo accounts

| نقش | ایمیل | گذرواژه |
| --- | --- | --- |
| مدیر | `admin@novin.demo` | `NovinAdmin1234` |
| سردبیر | `editor@novin.demo` | `NovinAdmin1234` |
| عضو | `member@novin.demo` | `NovinMember1234` |

## Content model

`users`, `profiles`, `categories`, `courses`, `events`, `registrations`, `jobs`,
`articles`, `ideas`, `works`, `applications`, `notifications`, `saved_items`,
`settings`, `pages`, `faqs`, `activity_log`, `newsletter_subscribers`,
`contact_messages`, `media_assets` — see `server/src/schema.sql`.

All demonstration records are flagged `is_demo` and labelled «محتوای نمونه» in the UI.
Administrators replace them from `/admin`.

## Development

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

- Public site: http://localhost:3000
- API health: http://localhost:3000/api/health

See `AGENTS.md` for demo accounts and operational notes.
