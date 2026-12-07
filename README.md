# Jahid Daily Blog (জাহিদ ডেইলি ব্লগ)

A bilingual (**Bangla & English**) personal digital blog, editorial magazine, photo journal, and video sharing platform powered by Next.js 15 App Router, Redux Toolkit + RTK Query, Express/Mongoose MVC architecture, and Tailwind CSS.

---

## Key Features

- **Bilingual Platform (বাংলা + English)**:
  - Defaults to **Bangla (`bn`)** with instant switching between **বাংলা** and **EN** in the header, footer, and admin studio (`localStorage` persisted, zero page reload).
  - Bilingual database fields (`*Bn` alongside English defaults) across posts, categories, tags, media items, and site settings.
  - Bengali typography powered by Google Fonts (`Noto Sans Bengali` & `Noto Serif Bengali`).
- **Official Brand Identity**:
  - Uses the official brand logo across the Navbar, Footer, Auth screen, Admin Studio, and default site settings while preserving natural aspect ratio.
- **Editorial & Media Publishing**:
  - **Articles**: Long-form Markdown essays with reading-time calculation, multi-image galleries, tags, categories, and bilingual copy.
  - **Photo Stories**: Curated photo gallery with lightbox preview and category filtering.
  - **Video Essays**: Video posts with custom poster thumbnails and playback support.
  - **Post Scheduling**: Publish immediately (`published`), save as `draft`, or schedule (`scheduled` with `scheduledAt` timestamp) for automatic public visibility once due.
  - **Social Sharing**: Direct share actions (Facebook, X, LinkedIn, WhatsApp) and Copy Link on article and video pages.
- **Reader Engagement**:
  - Search across titles, excerpts, tags, and categories in both Bangla and English.
  - Likes, bookmarks, reader comments, and newsletter subscriptions.
- **Admin Studio (`/admin`)**:
  - Analytics overview (views, likes, comments, subscribers, category distribution).
  - Bilingual post & video composer with live compose language switcher, scheduling, gallery multi-image upload, and video poster thumbnail upload.
  - Batch multi-file Media Library uploader (Cloudinary or local `/public/uploads` fallback).
  - Category & Tag taxonomy manager (`EN` + `বাংলা`), comments/newsletter/users management, and direct Website Logo upload & Brand/Hero/About/SEO settings.
- **SEO & Structured Data**:
  - Dynamic metadata, `/sitemap.xml`, `/robots.txt`, and Schema.org JSON-LD (`WebSite`, `BlogPosting`, `VideoObject`).

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS v4, Redux Toolkit & RTK Query, Motion (`motion/react`), Lucide Icons, Three.js (`Hero3DStage`), React Hook Form, Zod, React Markdown, Sonner.
- **Backend**: Express.js 5 MVC modules (`/backend/src/modules/*`), Mongoose + automatic Local JSON Document Store adapter fallback (`.data/meridian-db.json`), JWT Access & Refresh Cookies/Bearer auth, `bcryptjs`, `multer`, Cloudinary SDK, Zod validation.

---

## Folder Structure

```text
├── app/                         # Next.js 15 App Router pages, SEO, and API gateway
│   ├── api/[...path]/route.js   # Unified API gateway delegating to Express MVC modules
│   ├── articles/[slug]/         # Dynamic article detail + BlogPosting JSON-LD
│   ├── videos/[slug]/           # Dynamic video detail + VideoObject JSON-LD
│   ├── admin/                   # Admin Studio route
│   ├── about/, contact/, photos/, search/, bookmarks/, login/
│   ├── layout.tsx               # Root layout, Google Fonts (Bangla + Latin), SEO metadata
│   ├── globals.css              # Tailwind v4 styles & Bangla typography rules
│   ├── robots.js & sitemap.js   # Dynamic SEO indexing routes
├── backend/
│   └── src/
│       ├── app.js               # Express app wiring & middleware
│       ├── server.js            # Standalone Express server entrypoint
│       ├── config/              # DB connector & Mongoose/local-store model factory
│       ├── middlewares/         # Auth, roles, rate limiting, error handling
│       ├── modules/             # MVC modules (auth, posts, categories, tags, media, comments, likes, bookmarks, newsletter, analytics, settings, users)
│       ├── routes/              # Combined Express API router
│       └── utils/               # Seed & bilingual backfill migration, JWT, Cloudinary, slugify
├── frontend/
│   └── src/
│       ├── components/          # Layout, editorial public components, and admin studio tabs
│       ├── i18n/                # Bangla & English UI dictionaries and localization helpers
│       ├── services/            # RTK Query API slice
│       ├── store/               # Redux store & UI/Auth slices
│       └── utils/               # Formatters (bn-BD / en-US dates & numbers)
├── public/                      # Static media, hero video, uploaded logo & user uploads
└── .env.example                 # Environment variable template
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting environment):

```env
GEMINI_API_KEY=""
APP_URL="http://localhost:3000"

# Leave MONGODB_URI empty to use the built-in persistent local JSON store (.data/meridian-db.json)
MONGODB_URI=""

# Strong random secrets recommended in production
JWT_ACCESS_SECRET=""
JWT_REFRESH_SECRET=""

# Optional Cloudinary upload credentials (falls back to /public/uploads when unset)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Optional initial admin override (otherwise claim admin via /login first-run setup)
ADMIN_EMAIL=""
ADMIN_PASSWORD=""

# Optional standalone Express port
BACKEND_PORT="4000"
```

### 3. Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000`. The first API request automatically seeds sample bilingual posts, categories, tags, media, and settings (and safely backfills missing Bangla fields on existing records).

Optional standalone Express backend server:

```bash
node backend/src/server.js
```

### 4. Production Build & Lint

```bash
npm run lint
npm run build
npm start
```

---

## Admin Access & First-Run Setup

1. Navigate to `/login`.
2. If no admin user exists yet and `ADMIN_EMAIL` / `ADMIN_PASSWORD` are not configured, the **Claim Admin Account** setup appears automatically so you can create the primary admin account securely.
3. Once signed in, access `/admin` to publish bilingual articles, schedule posts (`scheduled` + `scheduledAt`), batch-upload images/videos, upload custom video thumbnails, and update the website logo or settings.

---

## Troubleshooting

- **MongoDB vs Local Store**: If `MONGODB_URI` is empty or unreachable in local preview, the database layer seamlessly operates against `.data/meridian-db.json` with Mongoose-compatible queries, population, and sorting.
- **Media Uploads Without Cloudinary**: When `CLOUDINARY_*` keys are unset, uploaded photos, videos, and logos are automatically saved under `/public/uploads/` and served directly at `/uploads/...`.
- **Clean Rebuild**: Run `npm run clean` before `npm run build` if `.next` build artifacts become stale.
