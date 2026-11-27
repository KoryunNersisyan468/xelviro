# Xelviro — Vercel Deployment Guide

_Based on actual Next.js 15 configuration (`next.config.ts`), API routes (`app/api/*`), and persistence layer (`lib/server/store.ts`)._

## 1. Critical Pre-Deployment Architecture Notice

Before deploying to Vercel, note how persistence works today:
- **Works immediately on Vercel**: All 35 client-side tools, all 8 languages + RTL routing, SEO metadata/`sitemap.xml`/`robots.txt`/`ads.txt`, Consent UI, Google AdSense script integration, and `/api/ai/generate` (when `GEMINI_API_KEY` is configured).
- **Important limitation on Vercel Serverless Functions**: Currently, `lib/server/store.ts` persists users, sessions, saved tools, usage history, AI logs, blog edits, contact messages, and admin overrides to `data/toolbox-store.json` on the local filesystem. **Vercel Serverless Functions do not have a shared writable persistent filesystem** — writes fail on read-only deployment bundles or vanish between serverless invocations.
  - **Recommendation**: Before relying on user accounts, saved data, contact inbox, or admin mutations on Vercel, migrate `lib/server/store.ts` and `lib/server/auth.ts` to **Supabase** (see `SUPABASE_SETUP.md`). Alternatively, deploy on a persistent Node.js host/Docker volume (e.g., Cloud Run with volume or VPS) if keeping `data/toolbox-store.json`.

---

## 2. Connecting GitHub & Importing into Vercel

1. Push the repository to **GitHub** (ensure `.env.local` and `data/` are excluded via `.gitignore`).
2. Sign in to [https://vercel.com](https://vercel.com) and click **Add New → Project**.
3. Click **Import Git Repository**, authorize Vercel for your GitHub account/org, and select the `toolbox-ai` repository.

---

## 3. Build & Project Settings in Vercel

Use Vercel's standard Next.js preset:

| Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Next.js` |
| **Root Directory** | `./` (or the directory containing `package.json`) |
| **Install Command** | `npm install` (default) |
| **Build Command** | `npm run build` (runs `next build`; if syncing `public/ads.txt` at build time, use `node scripts/sync-ads-txt.mjs && npm run build`) |
| **Output Directory** | Leave default (`.next` handled automatically by Vercel Next.js builder) |
| **Node.js Version** | `22.x` (or `20.x`) in **Project Settings → General → Node.js Version** |

---

## 4. Environment Variables to Configure in Vercel

In **Vercel Project Settings → Environment Variables**, configure for **Production** (and **Preview** as needed):

| Variable | Scope | Value / Notes |
| :--- | :--- | :--- |
| `APP_URL` | Server (Preview & Prod) | Your canonical HTTPS URL, e.g., `https://yourdomain.com` (no trailing slash) |
| `GEMINI_API_KEY` | Server Secret | Real Google AI Studio / Gemini API key |
| `SESSION_SECRET` | Server Secret | High-entropy random string (`>= 32` chars) |
| `ADMIN_EMAILS` | Server | Optional comma-separated admin email addresses |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | Public | `"false"` until Google AdSense site review passes; `"true"` once approved |
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | Public | `""` or real `"ca-pub-XXXXXXXXXXXXXXXX"` |
| `NEXT_PUBLIC_ADSENSE_AUTO_ADS` | Public | `"false"` or `"true"` |
| `NEXT_PUBLIC_CMP_SCRIPT_URL` | Public | Optional `https://...` Google-certified CMP script URL |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public | Optional `G-XXXXXXXXXX` measurement ID |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Needed once Supabase client is wired |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Needed once Supabase client is wired |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Secret | Needed once Supabase server persistence is wired |

---

## 5. Connecting Supabase & Custom Domain

### Connecting Supabase
1. Either configure the 3 `SUPABASE_*` variables manually in Vercel **or** install the **Supabase Vercel Integration** from the Vercel Marketplace, which automatically injects `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` into your Vercel project.
2. Add your Vercel domain (`https://yourdomain.com/**` and `https://*.vercel.app/**`) under **Supabase → Authentication → URL Configuration → Redirect URLs**.

### Custom Domain Configuration
1. Go to **Vercel Project → Settings → Domains** and add your domain (e.g., `toolboxai.example` and `www.toolboxai.example`).
2. Add the DNS records Vercel provides at your registrar (`A` record `76.76.21.21` for apex / `CNAME` `cname.vercel-dns.com` for `www`).
3. Once SSL provisions, update `APP_URL` in Vercel Environment Variables to match your canonical `https://...` domain and **Redeploy** so `sitemap.xml`, `robots.txt`, canonical links, and `hreflang` tags use the live domain.

---

## 6. Post-Deployment Verification & Logs

### Verify Endpoints After Deploy
Replace `https://YOURDOMAIN.com` with your live URL:
1. **Locales & RTL**: Visit `/en`, `/ru`, `/hy`, `/es`, `/zh-CN`, `/hi`, `/ar` (confirm RTL layout), and `/fr`.
2. **Tools**: Run JSON Formatter (`/en/tools/json-formatter`) and Image Compressor (`/en/tools/image-compressor`).
3. **AI Studio**: Submit a short prompt on `/en/ai` and confirm HTTP 200 JSON output (or check `GEMINI_API_KEY` if 503).
4. **SEO & Ads Endpoints**:
   - `https://YOURDOMAIN.com/sitemap.xml` (verify canonical domain & 8 locales)
   - `https://YOURDOMAIN.com/robots.txt`
   - `https://YOURDOMAIN.com/ads.txt`
   - `https://YOURDOMAIN.com/api/advertising/config`

### Checking Deployment & Runtime Logs in Vercel
1. Open **Vercel Dashboard → Your Project → Deployments**, select the latest deployment, and inspect **Build Logs** for TypeScript (`tsc`) or Next.js compile issues.
2. Open the **Logs** tab (Runtime Logs) and filter by path (`/api/ai/generate`, `/api/auth/*`, `/api/admin`) to inspect HTTP status codes, server exceptions, or missing environment variable errors in real time.
