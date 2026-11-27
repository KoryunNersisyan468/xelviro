# Xelviro — Supabase Database Audit & Setup Guide

_Inspected directly from `package.json`, `supabase/migrations/001_initial_schema.sql`, `.env.example`, and application source files._

## 1. Honest Supabase Audit (Current State)

**Conclusion: Supabase is NOT connected, NOT installed, and NOT used by any runtime code.**

| Database / Backend Feature | Actual Status in Repo | Evidence |
| :--- | :--- | :--- |
| **Supabase NPM Packages (`@supabase/supabase-js`, `@supabase/ssr`)** | **Not Installed** | Absent from `package.json` `dependencies` and `devDependencies`. |
| **Browser Supabase Client** | **Not Implemented** | Zero imports or client files in `lib/` or `components/`. |
| **Server-Side Supabase Client** | **Not Implemented** | All server persistence uses `node:fs/promises` in `lib/server/store.ts`. |
| **Supabase Auth Integration** | **Not Implemented** | Auth uses custom `scryptSync` + `toolbox_session` cookies in `lib/server/auth.ts`. |
| **SQL Migration File Present** | **Present (Draft / Unapplied)** | `supabase/migrations/001_initial_schema.sql` (170 lines) exists. |
| **Live SQL Tables Created** | **Not Created** | No Supabase CLI config (`supabase/config.toml`) or live DB connection exists. |
| **Row Level Security (RLS) Policies** | **Partially Defined in Draft SQL** | Enabled on 7 of 10 tables; missing on `categories`, `tool_configs`, `platform_settings`; no admin policies. |
| **User Permissions & Triggers** | **Incomplete** | No `auth.users` insert trigger (`handle_new_user`) to populate `public.profiles`; no RPC/policy checks for `admin`. |
| **Admin Role Security (in SQL)** | **Incomplete** | `profiles.role` has a `CHECK ('user', 'admin')` constraint, **but RLS `Users update own profile` lacks a `WITH CHECK` preventing a user from updating their own `role` column via client PostgREST if Supabase Auth were exposed directly!** |
| **Supabase Storage** | **Not Configured** | No storage buckets or policies exist (image tools run client-side). |
| **Runtime Database Queries** | **None** | Application executes zero SQL/PostgREST queries; reads/writes `data/toolbox-store.json`. |

### Critical Schema Gaps in `supabase/migrations/001_initial_schema.sql`
Before applying `001_initial_schema.sql` to production, note these discrepancies against the current 8-language codebase:
1. **`profiles.preferred_locale` Constraint**: Currently `CHECK (preferred_locale IN ('en', 'ru', 'hy'))` — blocks the 5 new locales (`es`, `zh-CN`, `hi`, `ar`, `fr`).
2. **Multilingual Columns**: `categories`, `blog_posts`, and `announcements` only have `_en`, `_ru`, `_hy` columns instead of `JSONB` maps (or the 5 additional locale columns).
3. **Missing Tables**: `advertising_config` and `error_logs` (present in `data/toolbox-store.json`) do not exist in `001_initial_schema.sql`.
4. **Privilege Escalation Risk in RLS**: `CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);` does not restrict updates to `role` or `is_active` columns. If direct client-side Supabase updates are enabled, a column-restricted policy or database trigger must block self-promotion to `admin`.
5. **Service-Role Requirement**: `ai_usage_logs` and `usage_history` have RLS enabled without `INSERT` policies, meaning inserts must go through a server-side `SUPABASE_SERVICE_ROLE_KEY` client (or add appropriate policies).

---

## 2. Which Features Require Supabase vs. Work Without a Database

| Works Without Any Database (Static / Browser-Only / Stateless API) | Requires Supabase (on Vercel / Multi-Instance Production) |
| :--- | :--- |
| All 35 utility workbenches (Dev, Social, Canvas Design, Business, Math/Edu) | Persistent user registration, login, sessions, password resets |
| 8-language UI switching (`NEXT_LOCALE` cookie), themes, RTL support | Saved/bookmarked tools (`saved_tools`) & cross-device usage history |
| Cookie consent preferences (`localStorage` + consent scripts) | Persistent Admin Console edits (tool toggles, categories, blog CRUD, announcements) |
| Server-side AI calls (`/api/ai/generate` with `GEMINI_API_KEY`, minus persistent logs/cross-instance rate limit) | Persistent AI usage logs, error logs, contact form inbox, and AdSense admin overrides |

---

## 3. Step-by-Step Instructions to Configure Supabase

### Step 1: Create a Supabase Project
1. Sign in at [https://supabase.com](https://supabase.com) and click **New Project**.
2. Choose your organization, set a project name (e.g., `toolbox-ai-prod`), generate a strong database password, and select the region closest to your Vercel deployment region (e.g., `eu-west-2` or `us-east-1`).

### Step 2: Obtain Credentials
In your Supabase Dashboard, go to **Project Settings → API Keys** (or **API**):
1. Copy the **Project URL** → maps to `NEXT_PUBLIC_SUPABASE_URL`.
2. Copy the **Publishable key** (or legacy **anon** public key) → maps to `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Copy the **Secret key** (or legacy **service_role** key) → maps to `SUPABASE_SERVICE_ROLE_KEY` (**server-only, never prefix with `NEXT_PUBLIC_`**).

### Step 3: Install Supabase Packages (When Implementing DB Persistence)
Currently `@supabase/supabase-js` and `@supabase/ssr` are **not** installed. When you are ready to wire the backend to Supabase, run:
```bash
npm install @supabase/supabase-js @supabase/ssr
```

### Step 4: Configure Authentication in Supabase
1. Go to **Authentication → Providers** and ensure **Email** is enabled (enable **Confirm email** for real production verification).
2. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to your production domain (e.g., `https://your-domain.com` or `http://localhost:3000` locally).
   - Add Redirect URLs: `http://localhost:3000/**` and `https://your-domain.com/**`.

### Step 5: Apply & Upgrade Database Migrations
You can inspect the existing draft schema at `supabase/migrations/001_initial_schema.sql`. Before executing it in the **Supabase SQL Editor** (or via Supabase CLI), update it so it supports all 8 languages and protects `profiles.role`:
- Expand `preferred_locale` check to `('en', 'ru', 'hy', 'es', 'zh-CN', 'hi', 'ar', 'fr')`.
- Add tables for `advertising_config` and `error_logs`, and `JSONB` columns (or locale columns) for `categories`, `blog_posts`, and `announcements`.
- Add a trigger/constraint preventing non-service-role users from changing `profiles.role` or `profiles.is_active`.

**Using Supabase CLI (Ubuntu / Windows 11):**
```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```
*(Or paste the SQL directly into **Supabase Dashboard → SQL Editor → Run**.)*

### Step 6: Configure Row Level Security (RLS)
Verify in **Database → Tables** that RLS is enabled on **all** `public.*` tables:
- `profiles`: Users read/update own non-privileged fields only; `role` edits restricted to `service_role`.
- `saved_tools`, `usage_history`: `auth.uid() = user_id`.
- `categories`, `tool_configs`, `blog_posts`, `announcements`, `advertising_config`: Public `SELECT` on published/active records; writes restricted to `service_role` (executed by `/api/admin` after verifying admin session).
- `ai_usage_logs`, `contact_messages`, `error_logs`, `platform_settings`: No anonymous `SELECT`; inserts/reads handled server-side with `SUPABASE_SERVICE_ROLE_KEY`.

### Step 7: Storage (Optional)
Currently **not required**, because Image Compressor, Resizer, and Format Converter process images inside the browser via Canvas. If you later add user avatar uploads or cloud file exports, create a private bucket in **Storage → New bucket** with per-user folder policies (`(storage.foldername(name))[1] = auth.uid()::text`).

### Step 8: Test Database Connectivity
Once `@supabase/supabase-js` is installed and `.env.local` is populated, test connectivity from Node.js:
```bash
node -e "import('@supabase/supabase-js').then(async ({createClient}) => { const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY); const { error } = await sb.from('profiles').select('id').limit(1); console.log(error ?? 'Supabase connected OK'); })"
```
*(Remember to refactor `lib/server/store.ts` and `lib/server/auth.ts` to read/write Supabase instead of `data/toolbox-store.json` before expecting live traffic to persist in PostgreSQL.)*
