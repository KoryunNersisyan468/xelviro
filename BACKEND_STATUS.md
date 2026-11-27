# Xelviro — Backend Architecture Audit

_Inspected directly from `app/api/`, `lib/server/`, `lib/ai/`, and `next.config.ts`._

## 1. Backend Classification

**Current Architecture:** **Frontend with Next.js Server API Routes + Local JSON File Store (`data/toolbox-store.json`)**.

- It is **not** frontend-only: it has 11 active Next.js App Router API route handlers (`app/api/...`), server-side session authentication, password hashing, CSRF origin checks, rate limiting, and a server-side Gemini AI proxy.
- It is **not** connected to a hosted relational database or external backend service: all persistent data is read from and written to a single file on disk (`data/toolbox-store.json`) via an in-process async mutex (`mutateStore()` in `lib/server/store.ts`).

```text
Browser (React 19 / Next.js Client Components)
  ├── 35 Tool Workbenches ──> Local Browser Execution (JSON/Canvas/WebCrypto/Math)
  │                              └─ optional usage/save ──> POST /api/tools/usage
  ├── AI Studio UI ──────────> POST /api/ai/generate ─────> Gemini API (@google/genai)
  ├── Auth / Settings ───────> /api/auth/* ───────────────> lib/server/auth.ts
  ├── Contact Form ──────────> POST /api/contact ─────────> lib/server/store.ts
  └── Admin Console ─────────> GET/POST /api/admin ───────> data/toolbox-store.json
```

---

## 2. Complete Inventory of Backend API Routes

| Endpoint | Methods | Auth / Guard | Rate Limit | What It Actually Does |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Same-origin check, `allowRegistrations` flag | 10 / 60s / IP | Validates with Zod; hashes password (`scryptSync`); assigns `admin` if first account (`users.length === 0`) or listed in `ADMIN_EMAILS`; creates 14-day session cookie. |
| `/api/auth/login` | `POST` | Same-origin check | 15 / 60s / IP | Timing-safe `scryptSync` password verify, active account check, issues `HttpOnly` signed `toolbox_session` cookie. |
| `/api/auth/logout` | `POST` | Same-origin check | — | Removes matching session ID from `store.sessions` and deletes `toolbox_session` cookie. |
| `/api/auth/me` | `GET`, `PATCH`, `DELETE` | Session cookie (`GET` returns `null` if anon; `PATCH`/`DELETE` require auth) | — | Returns sanitized profile, `savedTools`, last 30 `usageHistory` entries; updates profile/locale/theme/password; deletes account & cascades `sessions`, `savedTools`, `usageHistory`. |
| `/api/auth/verify-email` | `POST` | Same-origin + Auth required | — | **Stubbed verification**: immediately marks `emailVerified: true` for current session without sending/checking an emailed link. |
| `/api/auth/reset-password` | `POST` | Same-origin check | 8 / 60s / IP | Issues 30-min token or resets password & revokes sessions. **No SMTP mailer**: returns `devPreviewToken` in JSON when matched. |
| `/api/ai/generate` | `POST` | Same-origin + Maintenance mode check | `aiRateLimitPerMinute` (default 15 / 60s / user or IP) | Validates prompt, length, tone, module slug, and output locale; calls `@google/genai` (`gemini-4-hydrogen`) using `GEMINI_API_KEY`; records `aiLogs`, `usageHistory`, and `errorLogs`. |
| `/api/tools/usage` | `POST` | Same-origin + Auth required for `toggleSave` | 60 / 60s / IP | Increments `toolConfigs[slug].usageCount`, appends `usageHistory` (if signed in), or toggles bookmark in `savedTools`. |
| `/api/contact` | `POST` | Same-origin check | 5 / 60s / IP | Validates contact message with Zod and pushes it to `store.contactMessages` for viewing in Admin Console. Does not send email. |
| `/api/advertising/config` | `GET` | Public read-only | — | Merges `store.advertisingConfig` with validated `NEXT_PUBLIC_*` env vars, checks `public/ads.txt` for a `pub-\d{16}` record, and returns `{ config, status }`. |
| `/api/admin` | `GET`, `POST` | Same-origin + strict `user.role === 'admin'` | — | `GET` returns metrics, users, configs, blog posts, last 100 AI logs, announcements, messages, last 50 error logs. `POST` runs Zod-validated discriminated-union mutations. |

---

## 3. Security, Authorization & Storage Assessment

### What Is Implemented Well
- **Password Hashing**: 16-byte random salt + 64-byte `crypto.scryptSync` + `crypto.timingSafeEqual` (`lib/server/security.ts`).
- **Session Cookies**: `HttpOnly`, `SameSite=Lax`, `Secure` in production, HMAC-SHA256 signed (`<sessionId>.<hmac>`), validated against server-stored `store.sessions` expiration (`14 days`).
- **CSRF / Origin Protection**: `isSameOriginOrLocal(request)` checks `Origin` vs `Host` headers on mutating endpoints.
- **Role-Based Access Control (Admin)**: Checked server-side on every `/api/admin` call via `verifyAdmin()`, which re-reads the user from the store and checks `user.role === 'admin'`. Self-demotion and self-deactivation are blocked.
- **AI Key Protection**: `GEMINI_API_KEY` is never prefixed with `NEXT_PUBLIC_` and is referenced exclusively in `lib/ai/provider.ts`.
- **File Write Safety**: Atomic temp-file write + `fs.rename` serialized through `global._storeMutex` (`lib/server/store.ts`).

### Current Limitations & Production Risks
1. **No Real Database (`data/toolbox-store.json`)**:
   - Will **fail or lose data on Vercel / AWS Lambda / multi-instance containers**, where the filesystem is ephemeral or read-only across invocations.
   - Single-node in-memory mutex (`global._storeMutex`) only coordinates within one Node.js process.
2. **In-Memory Rate Limiting (`global._rateLimitBuckets`)**:
   - Works on a single long-running Node server (`next start`), but resets on server restart and does not share state across serverless lambdas (needs Redis / Upstash / database-backed rate limiting at scale).
3. **`SESSION_SECRET` Fallback**:
   - If `SESSION_SECRET` is unset, `lib/server/security.ts` derives a deterministic fallback key from `process.cwd()`. On multi-instance deployments or production, `SESSION_SECRET` **must** be explicitly set.
4. **No Outbound Email Provider (SMTP / Resend)**:
   - Email verification (`verify-email`) and password reset (`reset-password`) do not send real emails.
   - Contact form submissions are only readable inside `/admin`, with no email alerts.
5. **First-Account Admin Bootstrap**:
   - `app/api/auth/register/route.ts` grants `role: 'admin'` automatically when `store.users.length === 0` or if the email matches `ADMIN_EMAILS`. In production, an operator must register the initial admin account immediately or remove first-user auto-admin after seeding.
6. **File Uploads**:
   - No backend upload endpoint or object storage integration exists; image tools process `File` objects directly in the browser via Canvas APIs.
