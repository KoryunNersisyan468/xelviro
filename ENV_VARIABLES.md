# Xelviro — Environment Variables Reference

_Audited against `.env.example` and every `process.env.*` reference in `app/`, `components/`, `lib/`, `scripts/`, and `next.config.ts`._

## 1. Variable Inventory

| Variable | Visibility | Required? | Purpose & Where Read in Code | Where to Obtain / Configure |
| :--- | :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Private (Server Only)** | Required for AI Studio | Authenticates `@google/genai` server requests in `lib/ai/provider.ts`. Never prefix with `NEXT_PUBLIC_`. | Google AI Studio API Keys; set in `.env.local` and Vercel/Cloud server secrets. |
| `APP_URL` | Server (`next` SSR/metadata) | Recommended in prod | Base canonical URL for `app/layout.tsx`, `app/[locale]/*` `alternates`, `app/sitemap.ts`, and `app/robots.ts`. Defaults to `http://localhost:3000`. | Your local URL or live HTTPS custom domain; set in `.env.local` and hosting env. |
| `SESSION_SECRET` | **Private (Server Only)** | Required in prod | HMAC-SHA256 key signing `toolbox_session` cookies in `lib/server/security.ts` (`>= 16` chars, recommended `32+`). Uses a dev-only deterministic fallback if omitted. | Generate locally with `crypto.randomBytes(32).toString('hex')`; set in `.env.local` and server secrets. |
| `ADMIN_EMAILS` | **Private (Server Only)** | Optional | Comma-separated emails automatically granted `role: 'admin'` on registration (`lib/server/auth.ts`). Note: the very first registered user is also granted admin. | Your operator email(s); set in `.env.local` / server secrets. |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | Public (Client + Server) | Optional (`"false"`) | Enables Google AdSense loading globally (`lib/advertising/config.ts`, `lib/server/store.ts`). Set `"true"` only after AdSense approval. | AdSense operator setting; `.env.local` / Vercel env. |
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | Public (Client + Server) | Optional (`""`) | Verified Google AdSense Publisher ID (`ca-pub-XXXXXXXXXXXXXXXX`). Validated strictly by `isValidPublisherId()` in `lib/advertising/config.ts`, `app/layout.tsx`, and `scripts/sync-ads-txt.mjs`. | Google AdSense → Account → Account Information; `.env.local` / Vercel env. |
| `NEXT_PUBLIC_ADSENSE_AUTO_ADS` | Public (Client + Server) | Optional (`"false"`) | Toggles AdSense Auto Ads when AdSense is enabled (`lib/advertising/config.ts`). | AdSense operator setting; `.env.local` / Vercel env. |
| `NEXT_PUBLIC_CMP_SCRIPT_URL` | Public (Client + Server) | Optional (`""`) | HTTPS URL of a Google-certified CMP script (TCF v2.2) loaded in `components/ads/AdSenseProvider.tsx` (`isValidCmpScriptUrl()`). | Google AdSense Privacy & Messaging / certified CMP; `.env.local` / Vercel env. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public (Client + Server) | Optional (`""`) | Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`), validated via `isValidGaMeasurementId()` and loaded only after `consent.analytics === true` (`components/ads/AdSenseProvider.tsx`). | Google Analytics Admin → Data Streams; `.env.local` / Vercel env. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | **Currently Unused** | Listed in `.env.example` for planned Supabase client integration (`https://<project-ref>.supabase.co`). Not yet read by runtime code. | Supabase Dashboard → Project Settings → API. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | **Currently Unused** | Listed in `.env.example` for planned Supabase browser/SSR SDK (`@supabase/ssr`). Not yet read by runtime code. | Supabase Dashboard → Project Settings → API. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Private (Server Only)** | **Currently Unused** | Listed in `.env.example` for privileged server-side Supabase operations. **Must never be exposed to browser code.** | Supabase Dashboard → Project Settings → API. |
| `DISABLE_HMR` | Build / Runtime | Managed by AI Studio | Disables Webpack file watching in `next.config.ts` when set to `"true"`. Do not set in normal local dev. | Runtime container environment. |
| `NODE_ENV` | Runtime | Automatic | Automatically `"development"` during `next dev` and `"production"` during `next build`/`next start`. Controls `Secure` flag on `toolbox_session` cookie (`lib/server/auth.ts`). | Managed by Next.js / Node.js. |

---

## 2. Security Rules for Environment Configuration

1. **Never put secrets in `NEXT_PUBLIC_*` variables**: Anything prefixed with `NEXT_PUBLIC_` is inlined into client JavaScript bundles sent to browsers.
2. **Never commit `.env.local` or `.env`**: Only `.env.example` (with empty or placeholder values) belongs in Git.
3. **Strict Validation**: AdSense, CMP, and GA4 variables are validated against strict formats (`ca-pub-\d{16}`, `https://...`, `G-[A-Z0-9]{6,}`), so placeholder text or invalid characters will safely keep external scripts disabled.

---

## 3. Clean Example `.env.local` (No Real Credentials)

```env
# --- Server-Side Secrets (NEVER expose with NEXT_PUBLIC_) ---
GEMINI_API_KEY="REPLACE_WITH_YOUR_GEMINI_API_KEY"
SESSION_SECRET="REPLACE_WITH_64_CHAR_RANDOM_HEX_SECRET"
ADMIN_EMAILS="admin@example.com"

# --- Canonical URL ---
APP_URL="http://localhost:3000"

# --- Optional Google AdSense & Analytics (Public Client Identifiers) ---
NEXT_PUBLIC_ADSENSE_ENABLED="false"
NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=""
NEXT_PUBLIC_ADSENSE_AUTO_ADS="false"
NEXT_PUBLIC_CMP_SCRIPT_URL=""
NEXT_PUBLIC_GA_MEASUREMENT_ID=""

# --- Future Supabase Connection (Currently unused by runtime code) ---
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""
```
