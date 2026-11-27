# Google AdSense Readiness & Monetization Report — Xelviro

This document summarizes the technical advertising, privacy consent, legal, and SEO readiness architecture implemented in **Xelviro**, alongside the manual owner steps required before enabling live monetization.

> **Important Notice**: Technical implementation of legal pages, consent gating, and AdSense integration does **not** guarantee Google AdSense approval, and does **not** constitute legal advice. Site ownership, publisher verification, domain history, and regional compliance must be verified and reviewed by the site owner prior to enabling advertising.

---

## 1. Completed Technical Architecture

### Legal, Policy, and Help Pages (8 Languages: EN / RU / HY / ES / ZH-CN / HI / AR / FR)
All required pages are implemented as individually accessible, server-rendered multilingual routes (`/[locale]/...`) with root permanent redirects (`/slug` → `/en/slug`) and linked in the global footer (`SiteFooter`) on every page:
- `/about` (`/[locale]/about`)
- `/contact` (`/[locale]/contact`) — interactive contact form stored in server moderation queue + honest owner contact transparency notice (no fabricated physical addresses, phone numbers, or corporate registrations)
- `/privacy-policy` (`/[locale]/privacy-policy`)
- `/terms-of-service` (`/[locale]/terms-of-service`)
- `/cookie-policy` (`/[locale]/cookie-policy`)
- `/cookie-settings` (`/[locale]/cookie-settings`) — persistent granular consent preferences UI
- `/disclaimer` (`/[locale]/disclaimer`)
- `/help` (`/[locale]/help`) — Help & Documentation hub with category directory, practical tutorials, and `FAQPage` JSON-LD

Legacy `/privacy` and `/terms` routes permanently redirect (`308`) to `/privacy-policy` and `/terms-of-service` to prevent duplicate-content issues.

### Modular Google AdSense Integration
- **Environment & Admin Configuration**: Publisher ID (`NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` or Admin Panel override) is validated against `^ca-pub-\d{16}$`. No secret credentials are exposed to client code.
- **Official Verification**: When a valid publisher ID is configured, `<meta name="google-adsense-account" content="ca-pub-..." />` is emitted in `<head>` by `app/layout.tsx`.
- **Consent-Gated Script Loading**: `AdSenseProvider` loads `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js` **only when all conditions pass**:
  1. Advertising is enabled (`enabled: true`)
  2. Publisher ID matches `ca-pub-` + 16 digits
  3. Current route is not excluded
  4. User has granted `advertising` consent (when `requireConsent` is enabled)
- **Responsible Responsive `<AdSlot>` Placements**:
  - `home-mid` (between non-interactive editorial sections)
  - `tools-catalog-top` (between catalog heading and grid)
  - `tool-below-output` (strictly below the tool workbench and local privacy notice)
  - `ai-below-studio` (below AI Studio workspace)
  - `blog-in-article` (mid-article between paragraphs)
  - `blog-footer` (below article content)
  - Never placed near navigation links, action buttons, or file downloads.
  - Enforces container `minHeight` to reduce Cumulative Layout Shift (CLS).
  - Renders `null` in production whenever ads are disabled, unconfigured, excluded, or unconsented (zero fake ad placeholders).
- **Protected Routes**: `/login`, `/register`, `/reset-password`, `/dashboard`, `/settings`, `/admin`, `/contact`, and all policy/legal routes are permanently excluded from advertisements via `ALWAYS_EXCLUDED_SEGMENTS`.

### `ads.txt` Template & Sync Helper
- `public/ads.txt` contains a safe template explaining where to place your `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` record.
- No fabricated publisher ID is present in `public/ads.txt`.
- Helper script `scripts/sync-ads-txt.mjs` safely updates `public/ads.txt` from `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` only when the ID passes strict format validation.

### Privacy & Consent Management
- **Google Consent Mode v2**: Inline script in `<head>` sets `ad_storage`, `ad_user_data`, `ad_personalization`, and `analytics_storage` to `'denied'` by default before any third-party script loads.
- **Granular Consent Banner & Settings (`ConsentProvider`, `ConsentBanner`, `CookieSettingsClient`)**:
  - Supports all 8 platform languages (`en`, `ru`, `hy`, `es`, `zh-CN`, `hi`, `ar`, `fr`).
  - Provides **Accept All**, **Reject Non-Essential**, and **Customize** actions.
  - Separates Strictly Necessary storage from Analytics and Advertising cookies.
  - Updates `gtag('consent', 'update', ...)` and supports reopening preferences anytime via `/cookie-settings`.
- **Google-Certified CMP / IAB TCF v2.2 Hook**:
  - `ConsentProvider` listens to `window.__tcfapi` when an external IAB TCF v2.2 CMP is loaded.
  - `AdSenseProvider` supports loading an external certified CMP script via `NEXT_PUBLIC_CMP_SCRIPT_URL`.

### Advertising Admin Console (`/[locale]/admin` → Advertising Tab)
- Live configuration status summary (Global runtime status, Publisher ID validation, `ads.txt` record status, Consent Gate status, Active Placements count).
- Controls for global enable/disable, Publisher ID, Google Auto Ads, Consent requirement, excluded paths, and per-tool exclusions.
- Per-placement Slot ID, Enabled, Desktop, and Mobile toggles for all 6 ad slots.
- **Preview Ad Placements** wireframe mode that renders layout boxes inside Admin without loading third-party ad scripts or manipulating clicks/impressions.

### SEO & Content Depth Across All 35 Tools
- Unique localized `seoTitle` and `seoDescription` for all 35 tools across all 8 languages (`lib/tools/guides/`).
- Every tool page includes an explanation, numbered usage steps, a worked example (`input`, `output`, `note`), 2 FAQs, related blog tutorials, and related tools, plus `SoftwareApplication` and `FAQPage` JSON-LD.
- Self-referencing `canonical` URLs and `hreflang` (`en`, `ru`, `hy`, `es`, `zh-Hans`, `hi`, `ar`, `fr`, `x-default`) across all localized routes.
- Valid `sitemap.xml`, `robots.txt` (blocking `/api/` and private/auth routes), and localized custom `404` pages.

---

## 2. Missing / Pending Owner-Only Items (Pre-Launch Checklist)

These items **cannot** be automated inside code and must be completed by the site owner:

1. **Production Custom Domain & Live Hosting**: Deploy Xelviro to a public HTTPS domain (e.g., on Vercel). AdSense requires a publicly accessible root domain (`https://yourdomain.com`).
2. **AdSense Account & Site Submission**: Register or sign in at Google AdSense, add your live domain, and retrieve your real `ca-pub-XXXXXXXXXXXXXXXX` Publisher ID.
3. **Configure Publisher ID**:
   - Set `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID="ca-pub-XXXXXXXXXXXXXXXX"` in Vercel Environment Variables (and/or in Admin → Advertising).
   - Run `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-XXXXXXXXXXXXXXXX node scripts/sync-ads-txt.mjs` (or paste your line into `public/ads.txt`) and redeploy so `https://yourdomain.com/ads.txt` serves your real publisher record.
4. **Create Ad Units (Optional Manual Slots)**: In AdSense, create responsive ad units and paste each numeric Slot ID into Admin → Advertising for the placements you want active (or enable Auto Ads).
5. **Configure Google-Certified CMP (Required for EEA / UK / Switzerland Traffic)**:
   - Register your domain with Google's Funding Choices CMP (inside AdSense Privacy & Messaging) or a Google-certified IAB TCF v2.2 CMP.
   - If using an external CMP script URL, set `NEXT_PUBLIC_CMP_SCRIPT_URL` in environment variables.
6. **Legal & Business Verification**:
   - Have legal counsel or a privacy specialist review `/privacy-policy`, `/cookie-policy`, `/terms-of-service`, and `/disclaimer` for your target jurisdictions (GDPR, UK GDPR, CCPA/CPRA, etc.).
   - Add any jurisdictionally required operator contact details if applicable to your publishing entity.

---

## 3. Verification & Testing Instructions

### Automated Verification
```bash
npm test
npm run typecheck
npm run lint
npm run build
```

### Manual Verification Walkthrough
1. **Consent Blocking Before Decision**:
   - Open an incognito window to `/en/tools/json-formatter`.
   - Open DevTools → Network and filter by `adsbygoogle` and `googletagmanager`.
   - Confirm neither script loads before clicking **Accept All**, and confirm the cookie consent banner appears cleanly in EN/RU/HY.
2. **Consent Update & Persistence**:
   - Click **Reject Non-Essential** → verify advertising remains denied and no AdSense script loads.
   - Navigate to `/en/cookie-settings` → enable Advertising and save → confirm preferences persist across page reloads.
3. **Admin Advertising Preview**:
   - Sign in as admin → open `/en/admin` → **Advertising** tab.
   - Toggle **Preview Ad Placements** to inspect slot dimensions without making real ad network requests.
4. **Crawlability & Technical Endpoints**:
   - Check `/ads.txt`, `/robots.txt`, `/sitemap.xml`, and `/en/non-existent-page` (404).
   - Inspect `<head>` on `/en/tools/json-formatter`, `/ru/tools/json-formatter`, and `/hy/tools/json-formatter` to confirm unique titles, descriptions, self-referencing `<link rel="canonical">`, and `hreflang` links.

---

## 4. Known Limitations

- **File-Backed Default Persistence**: The local JSON store (`data/store.json`) persists admin settings on single-node deployments; serverless multi-instance platforms like Vercel have ephemeral local filesystems unless paired with an external database or environment variables. Always set `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` and `NEXT_PUBLIC_ADSENSE_ENABLED` as Vercel Environment Variables so advertising settings remain durable across cold starts.
- **Built-in CMP vs. TCF String Generation**: The built-in Consent Banner + Consent Mode v2 handles granular first-party gating and Consent Mode signals globally. For EEA/UK/CH personalized AdSense serving requiring an IAB TCF v2.2 consent string, you must activate AdSense's built-in Privacy & Messaging CMP or provide a Google-certified CMP via `NEXT_PUBLIC_CMP_SCRIPT_URL`.
- **Single-Page Route Transitions**: Client-side navigation triggers `AdSlot` mount effects cleanly; when Auto Ads are enabled, Google's Auto Ads script handles SPA mutations automatically once loaded.
