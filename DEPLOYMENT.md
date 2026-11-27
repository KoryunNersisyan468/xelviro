# Deployment Guide — Xelviro

This guide covers production deployment on **Vercel** (recommended for Next.js 15 App Router), custom domain DNS setup, Google AdSense verification, `ads.txt`, and post-deploy verification.

---

## 1. Architecture & Compatibility Notes

Xelviro uses **dynamic SSR routes**, **Node.js API routes** (`/api/ai/generate`, `/api/auth/*`, `/api/admin`, `/api/advertising/config`), and `cookies()` from `next/headers`.
- Do **NOT** use `output: 'export'` (static export does not support server API routes or authenticated cookies).
- Deploy as a standard Next.js server application on **Vercel** (Node.js 20+ runtime) or any Node.js container host using `npm run build && npm run start`.

---

## 2. Vercel Deployment (Step-by-Step)

### Step A — Push Repository & Connect to Vercel
1. Push your repository to GitHub (or GitLab / Bitbucket).
2. Sign in to [Vercel](https://vercel.com) → **Add New… → Project**.
3. Import your repository.
4. Keep the framework preset as **Next.js**:
   - Build Command: `npm run build`
   - Output Directory: `.next` (default)
   - Install Command: `npm install`

### Step B — Configure Environment Variables in Vercel
In **Project Settings → Environment Variables**, configure the following for **Production** (and **Preview** if desired):

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for AI Studio) | Server-only Google Gemini API key. Never prefix with `NEXT_PUBLIC_`. |
| `APP_URL` | Yes | Canonical HTTPS origin without trailing slash, e.g. `https://yourdomain.com`. |
| `SESSION_SECRET` | Yes | Random 64-char hex secret (`openssl rand -hex 32`). |
| `ADMIN_EMAILS` | Recommended | Comma-separated email addresses granted Admin Console access. |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | Optional | Set to `true` only after AdSense approves your site; otherwise `false`. |
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | Optional | Your real AdSense Publisher ID (`ca-pub-XXXXXXXXXXXXXXXX`). |
| `NEXT_PUBLIC_ADSENSE_AUTO_ADS` | Optional | Set to `true` to allow AdSense Auto Ads when enabled. |
| `NEXT_PUBLIC_CMP_SCRIPT_URL` | Optional | HTTPS script URL for a Google-certified IAB TCF v2.2 CMP (if using an external CMP). |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 measurement ID (`G-XXXXXXXXXX`); only loaded after analytics consent. |

> **Serverless Persistence Note**: Because Vercel Serverless Functions use an ephemeral filesystem, always store `NEXT_PUBLIC_ADSENSE_ENABLED`, `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`, and `NEXT_PUBLIC_ADSENSE_AUTO_ADS` in Vercel Environment Variables for durable production behavior across cold starts.

---

## 3. Custom Domain & DNS Configuration

1. In Vercel, open **Project Settings → Domains → Add Domain** and enter your domain (e.g., `yourdomain.com` and `www.yourdomain.com`).
2. Configure DNS records at your domain registrar (or Cloudflare DNS):
   - **Apex / Root domain (`@`)**: `A` record pointing to `76.76.21.21` (or your Vercel-provided Anycast IP).
   - **Subdomain (`www`)**: `CNAME` record pointing to `cname.vercel-dns.com`.
3. Wait for DNS propagation; Vercel provisions Let's Encrypt **TLS/HTTPS certificates automatically**.
4. Update `APP_URL` in Vercel Environment Variables to `https://yourdomain.com` and redeploy so `sitemap.xml`, `robots.txt`, `canonical`, and `hreflang` URLs match your live domain.

---

## 4. Google AdSense Verification & `ads.txt`

1. **Add Publisher ID for Verification**:
   - Set `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID="ca-pub-XXXXXXXXXXXXXXXX"` in Vercel and redeploy.
   - Verify `<meta name="google-adsense-account" content="ca-pub-XXXXXXXXXXXXXXXX">` appears in the HTML `<head>` of `https://yourdomain.com/en`.
2. **Publish `public/ads.txt`**:
   - Before committing/deploying, generate your verified `public/ads.txt` entry locally:
     ```bash
     NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-XXXXXXXXXXXXXXXX node scripts/sync-ads-txt.mjs
     ```
   - Confirm `public/ads.txt` contains `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.
   - Deploy and verify `https://yourdomain.com/ads.txt` returns `HTTP 200` with `text/plain` content.
3. **Configure Certified CMP (EEA / UK / Switzerland)**:
   - Enable Privacy & Messaging CMP inside Google AdSense or set `NEXT_PUBLIC_CMP_SCRIPT_URL` to your certified IAB TCF v2.2 CMP script.
4. **Enable Ads After Approval**:
   - Once AdSense approves your domain, set `NEXT_PUBLIC_ADSENSE_ENABLED="true"` (and configure any manual Slot IDs in `/en/admin` → **Advertising**), then redeploy.

---

## 5. Google Search Console & Post-Deploy Checks

1. Verify `https://yourdomain.com/robots.txt` and `https://yourdomain.com/sitemap.xml` return HTTP 200.
2. Add your domain in **Google Search Console**, verify ownership via DNS TXT record, and submit `https://yourdomain.com/sitemap.xml`.
3. Run live smoke checks across all 8 locales:
   - `/en`, `/ru`, `/hy`, `/es`, `/zh-CN`, `/hi`, `/ar` (`dir="rtl"`), `/fr`
   - `/en/tools/json-formatter`, `/ru/tools/qr-code-generator`, `/hy/tools/password-generator`, `/ar/tools/scientific-calculator`
   - `/en/about`, `/en/contact`, `/en/help`, `/en/privacy-policy`, `/en/terms-of-service`, `/en/cookie-policy`, `/en/cookie-settings`, `/en/disclaimer`
   - `/ads.txt` and `/en/non-existent-route` (custom 404)
4. Verify in browser DevTools that `adsbygoogle.js` and `gtag/js` do **not** load before the visitor grants consent.
